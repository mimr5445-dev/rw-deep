import * as T from "three";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  CAMERA_MOVES,
  CAST,
  CLIPS,
  LIGHTS,
  LOOKS,
  PROPS,
  SETS,
  clamp,
  sample,
  type CameraMoveId,
  type CastId,
  type LightId,
  type LookId,
  type MotionFilm,
  type PropId,
  type PropPlacement,
  type SetId,
  type ViewId,
} from "./model";
import { makeProp } from "./props";
const cache = new Map<string, Promise<GLTF>>();
function source(file: string) {
  let task = cache.get(file);
  if (!task) {
    task = new GLTFLoader().loadAsync(file).catch((e) => {
      cache.delete(file);
      throw e;
    });
    cache.set(file, task);
  }
  return task;
}
const mat = (color: T.ColorRepresentation, roughness = 0.55, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
function mesh(
  geo: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}
function clean(root: T.Object3D) {
  root.traverse((o) => {
    const m = o as T.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material)
      for (const material of Array.isArray(m.material)
        ? m.material
        : [m.material])
        material.dispose();
  });
}
export type WorldStats = {
  bones: number;
  triangles: number;
  character: string;
  clips: number;
};
/** A real skinned glTF scene; actions are sampled at absolute time for backwards seeking and reproducible export. */
export class MotionWorld {
  readonly renderer: T.WebGLRenderer;
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(34, 1, 0.05, 140);
  readonly controls: OrbitControls;
  private environment: T.WebGLRenderTarget;
  private setRoot = new T.Group();
  private propRoot = new T.Group();
  private propSignature = "";
  private actorRoot = new T.Group();
  private ambient!: T.HemisphereLight;
  private keyLight!: T.DirectionalLight;
  private fillLight!: T.DirectionalLight;
  private rimLight!: T.SpotLight;
  private lightingSignature = "";
  private cameraBase = new T.Vector3(3.6, 2.5, 5.2);
  private targetBase = new T.Vector3(0, 1.2, 0);
  private raycaster = new T.Raycaster();
  private rayNdc = new T.Vector2();
  private groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  private model: T.Object3D | null = null;
  private mixer: T.AnimationMixer | null = null;
  private actions = new Map<string, T.AnimationAction>();
  private bones: T.Bone[] = [];
  private helper: T.SkeletonHelper | null = null;
  private grid: T.GridHelper;
  private materialClones: T.Material[] = [];
  private generation = 0;
  private destroyed = false;
  private currentActor: CastId | null = null;
  private actorSignature = "";
  private heading = 0.25;
  private headingTarget = 0.25;
  private currentSet: SetId | null = null;
  private currentView: ViewId | null = null;
  private animated = false;
  private guides = true;
  private pose = "";
  stats: WorldStats = { bones: 0, triangles: 0, character: "", clips: 0 };
  onCameraChange: (() => void) | null = null;
  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene.background = new T.Color("#1b2434");
    this.scene.fog = new T.FogExp2("#1b2434", 0.029);
    const generator = new T.PMREMGenerator(this.renderer),
      room = new RoomEnvironment();
    this.environment = generator.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.48;
    room.dispose();
    generator.dispose();
    this.ambient = new T.HemisphereLight("#c3d5ee", "#353844", 1.45);
    this.keyLight = new T.DirectionalLight("#ffe9d3", 3.0);
    this.keyLight.position.set(-3.2, 7, 4);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    Object.assign(this.keyLight.shadow.camera, {
      left: -5,
      right: 5,
      top: 5,
      bottom: -5,
      near: 0.1,
      far: 30,
    });
    this.keyLight.shadow.normalBias = 0.025;
    this.keyLight.shadow.bias = -0.00025;
    this.keyLight.shadow.radius = 3;
    this.fillLight = new T.DirectionalLight("#8cbbff", 1.5);
    this.fillLight.position.set(5, 3, -2);
    this.rimLight = new T.SpotLight("#83e4c9", 42, 16, 0.65, 0.9, 1.1);
    this.rimLight.position.set(1, 5, -4);
    this.rimLight.target.position.set(0, 1, 0);
    this.scene.add(
      this.ambient,
      this.keyLight,
      this.fillLight,
      this.rimLight,
      this.rimLight.target,
    );
    this.scene.add(this.setRoot, this.propRoot, this.actorRoot);
    this.grid = new T.GridHelper(60, 60, "#55657b", "#37465a");
    this.grid.material = new T.LineBasicMaterial({
      color: "#526178",
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    this.grid.position.y = -0.196;
    this.scene.add(this.grid);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 1.25, 0);
    this.controls.enableDamping = false;
    this.controls.enablePan = true;
    this.controls.minDistance = 2.2;
    this.controls.maxDistance = 15;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minPolarAngle = 0.2;
    this.controls.addEventListener("change", () => this.onCameraChange?.());
    this.view("director", true);
    this.stage("studio");
  }
  async actor(id: CastId): Promise<boolean> {
    if (this.destroyed) return false;
    if (this.currentActor === id && this.model) return true;
    const token = ++this.generation;
    const asset = await source(CAST[id].file);
    if (token !== this.generation || this.destroyed) return false;
    this.actions.clear();
    if (this.mixer) {
      this.mixer.stopAllAction();
      if (this.model) this.mixer.uncacheRoot(this.model);
    }
    if (this.helper) {
      this.scene.remove(this.helper);
      this.helper.geometry.dispose();
      (this.helper.material as T.Material).dispose();
      this.helper = null;
    }
    this.actorRoot.clear();
    for (const m of this.materialClones) m.dispose();
    this.materialClones = [];
    // The GLB is cached; the colourway is a live material override so switching faces is instant.
    this.actorSignature = "";
    this.heading = CAST[id].rig === "human" ? Math.PI * 0.5 : 0.25;
    this.headingTarget = this.heading;
    this.model = cloneSkeleton(asset.scene);
    this.model.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        const materials = (
          Array.isArray(obj.material) ? obj.material : [obj.material]
        ).map((raw) => {
          const m = raw.clone() as T.MeshStandardMaterial;
          if (CAST[id].rig === "robot") {
            if (m.name === "Main") {
              m.color.set(CAST[id].color);
              m.emissive.set(CAST[id].trim);
              m.emissiveIntensity = id === "atlas" ? 0.12 : 0.3;
            }
            if (m.name === "Grey") {
              m.color.set(CAST[id].variantOf ? "#cfd6db" : "#b6bbc0");
            }
            if (m.name === "Black") m.color.set("#18212e");
            m.roughness = 0.38;
            m.metalness = 0.34;
          }
          this.materialClones.push(m);
          return m;
        });
        obj.material = Array.isArray(obj.material) ? materials : materials[0];
      }
    });
    this.model.updateMatrixWorld(true);
    this.model.traverse((o) => {
      if (o instanceof T.SkinnedMesh) o.skeleton.update();
    });
    const b = new T.Box3().setFromObject(this.model, true),
      size = b.getSize(new T.Vector3());
    const scale = 2.35 / size.y;
    this.model.scale.multiplyScalar(scale);
    this.model.updateMatrixWorld(true);
    this.model.traverse((o) => {
      if (o instanceof T.SkinnedMesh) o.skeleton.update();
    });
    const normalized = new T.Box3().setFromObject(this.model, true);
    this.model.position.y -= normalized.min.y;
    this.model.position.x -= (normalized.max.x + normalized.min.x) / 2;
    this.model.position.z -= (normalized.max.z + normalized.min.z) / 2;
    this.actorRoot.add(this.model);
    this.model.updateMatrixWorld(true);
    this.mixer = new T.AnimationMixer(this.model);
    for (const clip of asset.animations) {
      const a = this.mixer.clipAction(clip);
      a.play();
      a.paused = true;
      a.setEffectiveWeight(0);
      this.actions.set(clip.name || "human-walk", a);
    }
    this.bones = [];
    const unique = new Set<T.Bone>();
    this.model.traverse((o) => {
      if (o instanceof T.SkinnedMesh) {
        o.skeleton.bones.forEach((b) => unique.add(b));
      }
    });
    this.bones = [...unique];
    this.helper = new T.SkeletonHelper(this.model);
    this.helper.visible = false;
    this.helper.renderOrder = 10;
    const hm = this.helper.material as T.LineBasicMaterial;
    hm.depthTest = false;
    hm.transparent = true;
    hm.opacity = 0.85;
    this.scene.add(this.helper);
    this.currentActor = id;
    let triangles = 0;
    this.model.traverse((o) => {
      if (o instanceof T.Mesh)
        triangles +=
          (o.geometry.index?.count ??
            o.geometry.attributes.position?.count ??
            0) / 3;
    });
    this.stats = {
      bones: this.bones.length,
      triangles: Math.round(triangles),
      character: CAST[id].name,
      clips: asset.animations.length,
    };
    return true;
  }
  lighting(lightId: LightId, lookId: LookId) {
    const signature = lightId + ":" + lookId;
    if (signature === this.lightingSignature) return;
    this.lightingSignature = signature;
    const l = LIGHTS[lightId],
      g = LOOKS[lookId];
    this.keyLight.color.set(l.key);
    this.fillLight.color.set(l.fill);
    this.keyLight.intensity = l.intensity;
    this.fillLight.intensity = l.intensity * 0.48;
    this.ambient.color.set(g.tint);
    this.ambient.intensity = lookId === "noir" ? 0.58 : 1.12;
    this.renderer.toneMappingExposure = l.exposure * g.exposure;
    const colors: Record<LookId, string> = {
      neutral: "#1b2434",
      amber: "#39281d",
      teal: "#183536",
      noir: "#15161b",
      lavender: "#28213c",
      ice: "#263b4e",
    };
    (this.scene.background as T.Color).set(colors[lookId]);
    (this.scene.fog as T.FogExp2).color.set(colors[lookId]);
  }
  syncProps(items: PropPlacement[]) {
    const signature = JSON.stringify(items);
    if (signature === this.propSignature) return;
    this.propSignature = signature;
    clean(this.propRoot);
    this.propRoot.clear();
    for (const item of items) {
      const o = makeProp(item.prop);
      o.name = item.id;
      o.position.set(item.x, item.y, item.z);
      o.rotation.y = item.rotation;
      o.scale.setScalar(item.scale);
      this.propRoot.add(o);
    }
  }
  projectGround(clientX: number, clientY: number): [number, number] | null {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    this.rayNdc.set(
      ((clientX - r.left) / r.width) * 2 - 1,
      -((clientY - r.top) / r.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.rayNdc, this.camera);
    const hit = new T.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return null;
    return [clamp(hit.x, -30, 30), clamp(hit.z, -30, 30)];
  }
  private animateCamera(move: CameraMoveId, local: number, duration: number) {
    if (move === "static") return;
    const u = clamp(local / Math.max(0.01, duration), 0, 1),
      e = u * u * (3 - 2 * u),
      target = new T.Vector3(
        this.actorRoot.position.x,
        1.2 + this.actorRoot.position.y,
        this.actorRoot.position.z,
      );
    let offset = this.cameraBase.clone().sub(this.targetBase);
    switch (move) {
      case "dollyIn":
        offset.multiplyScalar(1 - 0.38 * e);
        break;
      case "dollyOut":
        offset.multiplyScalar(0.78 + 0.5 * e);
        break;
      case "crane":
        target.y += (e - 0.5) * 2.1;
        break;
      case "pan":
        target.x += (e - 0.5) * 3.4;
        break;
      case "reveal":
        target.x += (0.5 - e) * 2.6;
        break;
      case "orbitLeft":
        offset.applyAxisAngle(new T.Vector3(0, 1, 0), -0.75 * e);
        break;
      case "orbitRight":
        offset.applyAxisAngle(new T.Vector3(0, 1, 0), 0.75 * e);
        break;
      case "handheld":
        offset.x += Math.sin(local * 7.1) * 0.045;
        offset.y += Math.sin(local * 10.3) * 0.03;
        break;
      case "follow":
        offset.x -= 0.45;
        break;
      default:
        break;
    }
    this.camera.position.copy(target).add(offset);
    this.camera.lookAt(target);
    this.controls.target.copy(target);
  }
  setLens(lens: number) {
    const map: Record<number, number> = {
      18: 78,
      24: 64,
      35: 53,
      50: 39,
      85: 26,
      120: 18,
    };
    const fov = map[lens] ?? 53;
    if (this.camera.fov !== fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }
  stage(id: SetId) {
    if (this.currentSet === id) return;
    clean(this.setRoot);
    this.setRoot.clear();
    this.currentSet = id;
    const dark = mat("#263142", 0.34, 0.44),
      edge = mat("#344556", 0.4, 0.6),
      glow = new T.MeshStandardMaterial({
        color: "#9de4d1",
        emissive: "#76d4bd",
        emissiveIntensity: 2.0,
        toneMapped: false,
      });
    const floor = mesh(
      new T.PlaneGeometry(180, 180),
      mat(
        id === "desert"
          ? "#9d856a"
          : id === "garden"
            ? "#405744"
            : id === "foundry"
              ? "#303239"
              : id === "city"
                ? "#777a7b"
                : id === "temple"
                  ? "#777268"
                  : "#202c3a",
        id === "desert" || id === "garden" ? 0.94 : 0.46,
        0.18,
      ),
      0,
      -0.2,
      0,
    );
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;
    this.setRoot.add(floor);
    if (id === "studio") {
      const podium = mesh(
        new T.CylinderGeometry(2.45, 2.53, 0.18, 96),
        dark,
        0,
        -0.1,
        0,
      );
      podium.castShadow = false;
      this.setRoot.add(podium);
      const ring = mesh(
        new T.TorusGeometry(2.48, 0.016, 5, 96),
        glow,
        0,
        -0.09,
        0,
      );
      ring.rotation.x = Math.PI / 2;
      this.setRoot.add(ring);
      const top = mesh(
        new T.CylinderGeometry(2.4, 2.4, 0.012, 96),
        mat("#3c4856", 0.38, 0.35),
        0,
        -0.003,
        0,
      );
      top.castShadow = false;
      this.setRoot.add(top);
      const largeRing = mesh(
        new T.TorusGeometry(3.5, 0.025, 7, 96),
        edge,
        0,
        0.018,
        0,
      );
      largeRing.rotation.x = Math.PI / 2;
      this.setRoot.add(largeRing);
      const backdrop = mesh(
        new T.TorusGeometry(2.65, 0.14, 8, 72),
        mat("#36455b", 0.36, 0.55),
        0,
        1.68,
        -3.1,
      );
      this.setRoot.add(backdrop);
      const inner = mesh(
        new T.TorusGeometry(2.56, 0.017, 5, 72),
        new T.MeshBasicMaterial({ color: "#677895", toneMapped: false }),
        0,
        1.68,
        -2.98,
      );
      this.setRoot.add(inner);
      for (const side of [-1, 1]) {
        const column = mesh(
          new T.BoxGeometry(0.22, 4.4, 0.25),
          edge,
          side * 4.1,
          2,
          -1.8,
        );
        const strip = mesh(
          new T.BoxGeometry(0.045, 3.65, 0.035),
          glow,
          side * 4.1,
          2.2,
          -1.65,
        );
        this.setRoot.add(column, strip);
        const foot = mesh(
          new T.BoxGeometry(0.85, 0.12, 0.85),
          dark,
          side * 4.1,
          -0.12,
          -1.8,
        );
        this.setRoot.add(foot);
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const m = mesh(
          new T.BoxGeometry(0.14, 0.007, 0.025),
          mat("#c5d9d3"),
          Math.sin(a) * 2.3,
          0.009,
          Math.cos(a) * 2.3,
        );
        m.rotation.y = a;
        this.setRoot.add(m);
      }
    } else if (id === "gallery") {
      const stone = mat("#9b9485", 0.85),
        base = mat("#37404e", 0.8);
      for (let i = 0; i < 6; i++) {
        const z = -3 - i * 3.4;
        for (const side of [-1, 1])
          this.setRoot.add(
            mesh(new T.BoxGeometry(0.4, 3.6, 0.5), stone, side * 2.65, 1.6, z),
          );
        const arch = mesh(
          new T.TorusGeometry(2.65, 0.22, 8, 36, Math.PI),
          stone,
          0,
          3.4,
          z,
        );
        this.setRoot.add(arch);
        const strip = mesh(
          new T.BoxGeometry(4.7, 0.012, 0.045),
          glow,
          0,
          -0.186,
          z,
        );
        this.setRoot.add(strip);
      }
      for (let i = 0; i < 12; i++) {
        const slab = mesh(
          new T.BoxGeometry(4.9, 0.05, 1.3),
          base,
          0,
          -0.17,
          2 - i * 1.5,
        );
        this.setRoot.add(slab);
      }
    } else if (id === "temple") {
      const stone = mat("#b5a68b", 0.82, 0.14),
        gold = mat("#b88c50", 0.43, 0.48);
      this.setRoot.add(
        mesh(new T.CylinderGeometry(2.8, 3, 0.2, 42), dark, 0, -0.09, 0),
      );
      this.setRoot.add(
        mesh(new T.BoxGeometry(1.75, 0.52, 0.72), stone, 0, 0.23, -1.25),
      );
      for (let i = 0; i < 7; i++) {
        const z = -5 + i * 1.65;
        for (const x of [-3.2, 3.2]) {
          this.setRoot.add(
            mesh(new T.CylinderGeometry(0.2, 0.28, 3.8, 14), stone, x, 1.72, z),
          );
          this.setRoot.add(
            mesh(
              new T.CylinderGeometry(0.34, 0.34, 0.15, 14),
              gold,
              x,
              3.64,
              z,
            ),
          );
        }
        this.setRoot.add(
          mesh(new T.BoxGeometry(6.65, 0.17, 0.38), gold, 0, 3.62, z),
        );
      }
    } else if (id === "foundry") {
      const steel = mat("#515964", 0.34, 0.74),
        copper = mat("#bb7140", 0.34, 0.67),
        wall = mat("#353a42", 0.84, 0.15);
      this.setRoot.add(mesh(new T.BoxGeometry(13, 5, 0.4), wall, 0, 2, -5.1));
      for (let i = 0; i < 6; i++) {
        const x = -4 + i * 1.6;
        this.setRoot.add(
          mesh(new T.BoxGeometry(0.18, 4.1, 0.2), steel, x, 2, -4.8),
        );
        this.setRoot.add(
          mesh(
            new T.CylinderGeometry(0.105, 0.105, 6.2, 10),
            i % 2 ? copper : steel,
            x - 0.22,
            3.4,
            -2.4,
          ),
        );
      }
      for (let i = 0; i < 4; i++) {
        const z = 1.2 - i * 2.5;
        this.setRoot.add(
          mesh(new T.BoxGeometry(8, 0.09, 0.12), steel, 0, 0.2, z),
        );
        this.setRoot.add(
          mesh(new T.BoxGeometry(8, 0.024, 0.035), glow, 0, 0.27, z - 0.1),
        );
      }
      for (const x of [-5, 5])
        this.setRoot.add(
          mesh(new T.CylinderGeometry(0.55, 0.66, 3, 20), steel, x, 1.45, -3.6),
        );
    } else if (id === "garden") {
      const grass = mat("#55745a", 0.95),
        leaf = mat("#4b7d56", 0.94),
        leaf2 = mat("#78906a", 0.92),
        bark = mat("#75533d", 0.94),
        steel = mat("#515964", 0.34, 0.74);
      this.setRoot.add(
        mesh(
          new T.BoxGeometry(4.4, 0.035, 31),
          mat("#ac9b7b", 0.94),
          0,
          -0.17,
          -7,
        ),
      );
      for (let i = 0; i < 22; i++) {
        const side = i % 2 ? 1 : -1,
          z = 2 - Math.floor(i / 2) * 2.3,
          x = side * (3.2 + (i % 3) * 0.65),
          h = 2 + (i % 4) * 0.3;
        this.setRoot.add(
          mesh(
            new T.CylinderGeometry(0.09, 0.15, h * 0.54, 8),
            bark,
            x,
            h * 0.27 - 0.17,
            z,
          ),
        );
        for (let j = 0; j < 3; j++)
          this.setRoot.add(
            mesh(
              new T.IcosahedronGeometry(0.46 + j * 0.09, 1),
              j % 2 ? leaf : leaf2,
              x + (j - 1) * 0.2,
              h * 0.46 + j * 0.39,
              z,
            ),
          );
        this.setRoot.add(
          mesh(new T.CylinderGeometry(0.3, 0.25, 0.28, 14), grass, x, 0.03, z),
        );
      }
      for (let i = 0; i < 7; i++) {
        const z = -6 + i * 2;
        this.setRoot.add(
          mesh(
            new T.CylinderGeometry(0.025, 0.025, 1.95, 7),
            steel,
            -0.95,
            0.84,
            z,
          ),
        );
        this.setRoot.add(
          mesh(new T.SphereGeometry(0.14, 12, 9), glow, -0.95, 1.82, z),
        );
      }
    } else if (id === "city") {
      const stone = mat("#969592", 0.79, 0.11),
        darkStone = mat("#50535b", 0.87, 0.16),
        water = mat("#416c80", 0.22, 0.55);
      this.setRoot.add(
        mesh(new T.BoxGeometry(7, 0.2, 12), stone, 0, -0.08, -0.4),
      );
      this.setRoot.add(
        mesh(new T.BoxGeometry(4.3, 0.035, 2.6), water, 0, 0.045, -4.8),
      );
      for (let i = 0; i < 5; i++) {
        const z = 2 - i * 2.15;
        for (const x of [-3.35, 3.35])
          this.setRoot.add(
            mesh(
              new T.CylinderGeometry(0.23, 0.3, 3.7, 15),
              i % 2 ? stone : darkStone,
              x,
              1.68,
              z,
            ),
          );
      }
      for (let i = 0; i < 3; i++)
        this.setRoot.add(
          mesh(
            new T.BoxGeometry(2.8, 0.16, 0.44),
            darkStone,
            0,
            0.11 + i * 0.16,
            -3 - i * 0.42,
          ),
        );
      for (const x of [-5.7, 5.7])
        this.setRoot.add(
          mesh(new T.BoxGeometry(0.6, 2, 0.5), darkStone, x, 0.9, -4.6),
        );
    } else {
      let seed = 73;
      const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const rock = mat("#76685b", 0.94),
        rock2 = mat("#a59176", 0.97);
      for (let i = 0; i < 40; i++) {
        const a = random() * Math.PI * 2,
          r = 5 + random() * 26,
          sz = 0.5 + random() * 3.6;
        const o = mesh(
          new T.DodecahedronGeometry(sz, 0),
          i % 3 ? rock : rock2,
          Math.sin(a) * r,
          sz * 0.32 - 0.2,
          Math.cos(a) * r,
        );
        o.scale.set(1, 0.5 + random() * 0.8, 1);
        o.rotation.set(random() * 0.3, random() * 6.28, random() * 0.25);
        this.setRoot.add(o);
      }
      const trail = mesh(
        new T.CircleGeometry(2.8, 64),
        mat("#b59b7b", 0.95),
        0,
        -0.194,
        0,
      );
      trail.rotation.x = -Math.PI / 2;
      this.setRoot.add(trail);
    }
    const fogs: Record<SetId, string> = {
      studio: "#1b2434",
      gallery: "#252638",
      desert: "#5a626c",
      temple: "#625746",
      foundry: "#383b43",
      garden: "#344b45",
      city: "#59606a",
    };
    const fog = fogs[id];
    (this.scene.background as T.Color).set(fog);
    (this.scene.fog as T.FogExp2).color.set(fog);
  }
  view(id: ViewId, force = false) {
    if (this.currentView === id && !force) return;
    this.currentView = id;
    const positions: Record<ViewId, [number, number, number]> = {
      director: [3.6, 2.5, 5.2],
      front: [0, 1.65, 7.8],
      side: [7, 1.9, 0.05],
      back: [0, 2, -7.8],
      orbit: [4.5, 2.8, 6.2],
      wide: [0, 3.7, 10],
      close: [0, 1.72, 3.4],
      low: [0, 0.7, 6.5],
      high: [0, 6.2, 7.5],
      overShoulder: [1.15, 2.15, 3.65],
      profile: [7.6, 1.75, 0.05],
      crane: [0, 8.7, 5],
      dutch: [3.7, 2.5, 4.8],
      follow: [3.2, 2.15, 4.6],
    };
    this.cameraBase.fromArray(positions[id]);
    this.targetBase.set(0, id === "high" || id === "crane" ? 1.18 : 1.28, 0);
    this.camera.position.copy(this.cameraBase);
    this.controls.target.copy(this.targetBase);
    this.camera.up.set(0, 1, 0);
    this.camera.rotation.z = id === "dutch" ? 0.16 : 0;
    this.camera.lookAt(this.targetBase);
    this.controls.update();
  }
  resetCamera() {
    this.view(this.currentView ?? "director", true);
  }
  size(w: number, h: number, dpr = 1) {
    const width = Math.max(2, Math.round(w * dpr)),
      height = Math.max(2, Math.round(h * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }
  }
  render(f: MotionFilm, t: number, showBones = false, grid = true) {
    if (this.destroyed || this.currentActor !== f.actor || !this.mixer) return;
    this.stage(f.set);
    this.lighting(f.lighting ?? "softbox", f.look ?? "neutral");
    this.syncProps(f.props ?? []);
    const frame = sample(f, t),
      curr = frame.segment;
    this.view(curr.view ?? f.view);
    this.setLens(curr.lens ?? 35);
    for (const a of this.actions.values()) {
      a.enabled = false;
      a.setEffectiveWeight(0);
    }
    const action = (
      motion: keyof typeof CLIPS,
      elapsed: number,
      rate: number,
      weight: number,
    ) => {
      const key =
        CAST[f.actor].rig === "human" ? "human-walk" : CLIPS[motion].clip;
      const a = this.actions.get(key) ?? this.actions.values().next().value;
      if (!a) return;
      const d = a.getClip().duration;
      a.enabled = true;
      a.paused = true;
      a.setEffectiveWeight(weight);
      a.time = CLIPS[motion].loop
        ? Math.max(0, elapsed * rate) % d
        : clamp(elapsed * rate, 0, Math.max(0, d - 0.0001));
    };
    const prev = f.segments[frame.index - 1],
      blend =
        prev && prev.motion !== curr.motion
          ? clamp(frame.local / 0.25, 0, 1)
          : 1;
    if (blend < 1 && prev)
      action(prev.motion, prev.duration + frame.local, prev.speed, 1 - blend);
    action(curr.motion, frame.local, curr.speed, blend);
    this.mixer.update(0);
    // Facing follows the direction of travel. The previous implementation snapped
    // between +90deg and -90deg the instant the path reversed, which read as a
    // robotic glitch. This turns toward the heading instead, and holds the last
    // heading while stationary.
    let targetX = 0;
    if (f.travel) {
      let distance = 0;
      for (let i = 0; i < frame.index; i++)
        distance +=
          CLIPS[f.segments[i].motion].speed *
          f.segments[i].duration *
          f.segments[i].speed;
      distance += CLIPS[curr.motion].speed * frame.local * curr.speed;
      targetX = 1.8 * Math.sin(distance / 1.8);
      this.actorRoot.position.x = targetX;
      if (CLIPS[curr.motion].speed > 0) {
        const velocity = Math.cos(distance / 1.8) >= 0 ? 1 : -1;
        this.headingTarget = velocity * Math.PI * 0.5;
      }
    } else {
      this.actorRoot.position.x = 0;
      this.headingTarget =
        CAST[f.actor].rig === "human" ? Math.PI * 0.5 : 0.25;
    }
    // Shortest-arc angular smoothing: never spin the long way round.
    let delta = this.headingTarget - this.heading;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    this.heading += delta * Math.min(1, 0.16);
    this.actorRoot.rotation.y = this.heading;
    this.actorRoot.position.z = 0;
    // The studio podium is y=0; gallery slabs and open ground have different physical heights.
    this.actorRoot.position.y =
      f.set === "studio"
        ? 0
        : f.set === "gallery" || f.set === "temple"
          ? -0.145
          : -0.194;
    const cameraMove = curr.cameraMove ?? "static";
    if (curr.view === "orbit" && cameraMove === "static") {
      const angle = 0.35 + frame.local * 0.32;
      const target = new T.Vector3(
        this.actorRoot.position.x,
        1.18 + this.actorRoot.position.y,
        this.actorRoot.position.z,
      );
      this.camera.position.set(
        target.x + Math.sin(angle) * 6.6,
        2.45,
        target.z + Math.cos(angle) * 6.6,
      );
      this.camera.lookAt(target);
      this.controls.target.copy(target);
    } else this.animateCamera(cameraMove, frame.local, curr.duration);
    this.keyLight.target.position.set(
      this.actorRoot.position.x,
      1.15 + this.actorRoot.position.y,
      this.actorRoot.position.z,
    );
    this.rimLight.target.position.copy(this.keyLight.target.position);
    this.grid.visible = grid;
    if (this.helper) this.helper.visible = showBones;
    this.model!.updateMatrixWorld(true);
    this.pose = this.bones
      .filter((_, i) => i % 5 === 1)
      .map((b) =>
        b.quaternion
          .toArray()
          .map((n) => n.toFixed(3))
          .join(","),
      )
      .join("|");
    this.canvas.dataset.poseSignature = this.pose;
    this.canvas.dataset.bones = String(this.stats.bones);
    this.renderer.render(this.scene, this.camera);
  }
  snapshot(): Promise<Blob> {
    return new Promise((res, rej) =>
      this.canvas.toBlob(
        (b) => (b ? res(b) : rej(Error("تعذر حفظ الإطار."))),
        "image/png",
      ),
    );
  }
  dispose() {
    this.destroyed = true;
    ++this.generation;
    this.onCameraChange = null;
    this.controls.dispose();
    this.mixer?.stopAllAction();
    if (this.model) this.mixer?.uncacheRoot(this.model);
    if (this.helper) {
      this.helper.geometry.dispose();
      (this.helper.material as T.Material).dispose();
    }
    for (const m of this.materialClones) m.dispose();
    clean(this.setRoot);
    this.environment.dispose();
    this.grid.geometry.dispose();
    (this.grid.material as T.Material).dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
