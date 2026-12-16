import * as THREE from "three";
import { PROPS, type PropId } from "./model";

const standard = (color: string, roughness = 0.68, metalness = 0.08) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const solid = (
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

/** Every catalogue entry builds actual, individually editable 3D geometry. */
export function makeProp(id: PropId) {
  const g = new THREE.Group(),
    spec = PROPS[id],
    main = standard(spec.color),
    dark = standard("#354152", 0.49, 0.55),
    edge = standard("#d2c6ac", 0.52, 0.24),
    emit = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      toneMapped: false,
    });
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    rotation = new THREE.Euler(),
  ) => {
    const m = solid(geometry, material, x, y, z);
    m.rotation.copy(rotation);
    g.add(m);
    return m;
  };
  switch (id) {
    case "cube":
      add(new THREE.BoxGeometry(1, 0.9, 0.9), main, 0, 0.45, 0);
      add(new THREE.BoxGeometry(1.012, 0.025, 0.025), edge, 0, 0.61, 0.46);
      break;
    case "crate":
      add(new THREE.BoxGeometry(1, 0.82, 0.86), main, 0, 0.41, 0);
      for (const x of [-0.4, 0.4])
        add(new THREE.BoxGeometry(0.075, 0.9, 0.9), edge, x, 0.41, 0);
      for (let i = -2; i <= 2; i++)
        add(
          new THREE.BoxGeometry(0.026, 0.73, 0.86),
          dark,
          i * 0.17,
          0.41,
          0,
          new THREE.Euler(0, 0, 0.54),
        );
      break;
    case "barrel":
      add(new THREE.CylinderGeometry(0.39, 0.36, 0.94, 24), main, 0, 0.48, 0);
      for (const y of [0.2, 0.73])
        add(
          new THREE.TorusGeometry(0.39, 0.034, 6, 24),
          edge,
          0,
          y,
          0,
          new THREE.Euler(Math.PI / 2, 0, 0),
        );
      add(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 24), dark, 0, 0.96, 0);
      break;
    case "chair":
      add(new THREE.BoxGeometry(0.72, 0.1, 0.66), main, 0, 0.59, 0);
      add(new THREE.BoxGeometry(0.72, 0.78, 0.1), main, 0, 0.98, -0.27);
      for (const x of [-0.29, 0.29])
        for (const z of [-0.26, 0.26])
          add(
            new THREE.CylinderGeometry(0.032, 0.047, 0.59, 8),
            dark,
            x,
            0.29,
            z,
          );
      for (const x of [-0.35, 0.35])
        add(new THREE.BoxGeometry(0.055, 0.07, 0.66), edge, x, 0.83, -0.12);
      break;
    case "bench":
      add(new THREE.BoxGeometry(1.8, 0.19, 0.58), main, 0, 0.56, 0);
      for (const x of [-0.63, 0.63])
        add(new THREE.BoxGeometry(0.22, 0.49, 0.49), dark, x, 0.25, 0);
      add(new THREE.BoxGeometry(1.75, 0.08, 0.53), edge, 0, 0.44, 0);
      break;
    case "lantern":
      add(new THREE.CylinderGeometry(0.25, 0.31, 0.48, 9), main, 0, 0.64, 0);
      add(new THREE.DodecahedronGeometry(0.21, 1), emit, 0, 0.64, 0);
      add(
        new THREE.TorusGeometry(0.26, 0.025, 6, 24),
        edge,
        0,
        0.39,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      add(new THREE.CylinderGeometry(0.027, 0.027, 0.65, 7), dark, 0, 1.22, 0);
      add(
        new THREE.TorusGeometry(0.1, 0.02, 5, 16),
        edge,
        0,
        1.56,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      break;
    case "pillar":
      add(new THREE.CylinderGeometry(0.27, 0.32, 2.48, 24), main, 0, 1.24, 0);
      add(new THREE.CylinderGeometry(0.38, 0.38, 0.17, 20), edge, 0, 0.1, 0);
      add(new THREE.CylinderGeometry(0.36, 0.32, 0.18, 20), edge, 0, 2.48, 0);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        add(
          new THREE.BoxGeometry(0.032, 2.1, 0.035),
          dark,
          Math.sin(a) * 0.27,
          1.23,
          Math.cos(a) * 0.27,
          new THREE.Euler(0, a, 0),
        );
      }
      break;
    case "column":
      add(new THREE.CylinderGeometry(0.14, 0.19, 2.5, 18), dark, 0, 1.25, 0);
      add(new THREE.CylinderGeometry(0.055, 0.055, 2.25, 9), emit, 0, 1.3, 0);
      add(new THREE.CylinderGeometry(0.28, 0.28, 0.09, 16), edge, 0, 0.05, 0);
      break;
    case "arch":
      for (const x of [-0.85, 0.85])
        add(new THREE.BoxGeometry(0.25, 2.05, 0.42), main, x, 1.03, 0);
      add(
        new THREE.TorusGeometry(0.85, 0.14, 10, 36, Math.PI),
        edge,
        0,
        2.05,
        0,
      );
      add(new THREE.BoxGeometry(2.04, 0.17, 0.5), dark, 0, 0.09, 0);
      break;
    case "planter":
      add(new THREE.CylinderGeometry(0.4, 0.29, 0.53, 18), main, 0, 0.27, 0);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2,
          h = 0.55 + (i % 3) * 0.2;
        add(
          new THREE.CapsuleGeometry(0.065, h / 2, 3, 7),
          i % 2 ? edge : emit,
          Math.sin(a) * 0.22,
          0.58 + h * 0.15,
          Math.cos(a) * 0.22,
          new THREE.Euler(0.25 * Math.cos(a), 0, -0.28 * Math.sin(a)),
        );
      }
      break;
    case "crystal":
      add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 12), dark, 0, 0.05, 0);
      const crystal = add(
        new THREE.OctahedronGeometry(0.49, 0),
        emit,
        0,
        0.82,
        0,
      );
      crystal.scale.set(0.8, 1.65, 0.8);
      add(
        new THREE.TorusGeometry(0.6, 0.024, 5, 28),
        edge,
        0,
        0.8,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      break;
    case "stairs":
      for (let i = 0; i < 4; i++)
        add(
          new THREE.BoxGeometry(1.7, 0.28, 1.65),
          i % 2 ? edge : main,
          0,
          0.14 + i * 0.28,
          0.93 - i * 0.48,
        );
      break;
    case "statue":
      add(new THREE.BoxGeometry(1, 0.24, 0.8), dark, 0, 0.12, 0);
      add(new THREE.CylinderGeometry(0.14, 0.31, 0.92, 9), edge, 0, 0.7, 0);
      add(new THREE.DodecahedronGeometry(0.35, 0), main, 0, 1.35, 0);
      add(
        new THREE.TorusGeometry(0.45, 0.035, 6, 24),
        emit,
        0,
        1.35,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      break;
    case "rocks":
      for (let i = 0; i < 4; i++) {
        const rock = add(
          new THREE.DodecahedronGeometry(0.3 + (i % 2) * 0.17, 1),
          i % 2 ? edge : main,
          -0.44 + i * 0.3,
          0.26 + (i % 2) * 0.06,
          i % 2 ? -0.15 : 0.16,
        );
        rock.scale.set(1, 0.58 + (i % 3) * 0.13, 0.8);
      }
      break;
    case "tree":
      add(new THREE.CylinderGeometry(0.09, 0.17, 1.55, 9), dark, 0, 0.77, 0);
      for (let i = 0; i < 4; i++)
        add(
          new THREE.ConeGeometry(0.61 - i * 0.09, 0.82, 9),
          i % 2 ? edge : main,
          0,
          1.38 + i * 0.4,
          0,
        );
      break;
    case "cactus":
      add(new THREE.CylinderGeometry(0.17, 0.22, 1.8, 12), main, 0, 0.9, 0);
      add(
        new THREE.CylinderGeometry(0.11, 0.14, 0.71, 10),
        edge,
        -0.34,
        0.85,
        0,
        new THREE.Euler(0, 0, Math.PI / 2),
      );
      add(
        new THREE.CylinderGeometry(0.11, 0.14, 0.7, 10),
        main,
        0.34,
        1.16,
        0,
        new THREE.Euler(0, 0, -Math.PI / 2),
      );
      add(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 9), edge, 0.6, 1.41, 0);
      break;
    case "cable":
      for (const x of [-0.38, 0.38]) {
        add(
          new THREE.CylinderGeometry(0.53, 0.53, 0.14, 26),
          edge,
          x,
          0.69,
          0,
          new THREE.Euler(0, 0, Math.PI / 2),
        );
        for (let i = 0; i < 3; i++)
          add(
            new THREE.TorusGeometry(0.34 - i * 0.065, 0.024, 5, 24),
            main,
            x,
            0.69,
            0,
            new THREE.Euler(0, Math.PI / 2, 0),
          );
      }
      add(
        new THREE.CylinderGeometry(0.12, 0.12, 0.96, 12),
        dark,
        0,
        0.69,
        0,
        new THREE.Euler(0, 0, Math.PI / 2),
      );
      add(new THREE.BoxGeometry(0.28, 0.1, 0.72), dark, 0, 0.06, 0);
      break;
    case "screen":
      add(
        new THREE.BoxGeometry(1.46, 0.95, 0.1),
        dark,
        0,
        1.14,
        0,
        new THREE.Euler(-0.13, 0, 0),
      );
      add(
        new THREE.PlaneGeometry(1.28, 0.76),
        emit,
        0,
        1.15,
        0.056,
        new THREE.Euler(-0.13, 0, 0),
      );
      for (const x of [-0.38, 0.38])
        add(
          new THREE.CylinderGeometry(0.035, 0.045, 0.65, 8),
          edge,
          x,
          0.34,
          0,
        );
      add(new THREE.BoxGeometry(1, 0.1, 0.35), dark, 0, 0.04, 0);
      break;
    case "ringlight": {
      const r = add(
        new THREE.TorusGeometry(0.62, 0.055, 10, 48),
        emit,
        0,
        1.66,
        0,
      );
      r.rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.045, 0.065, 1.28, 8), dark, 0, 0.68, 0);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        add(
          new THREE.CylinderGeometry(0.022, 0.032, 1.15, 7),
          edge,
          Math.cos(a) * 0.39,
          0.56,
          Math.sin(a) * 0.39,
          new THREE.Euler(0, 0, -Math.cos(a) * 0.48),
        );
      }
      add(new THREE.CylinderGeometry(0.22, 0.24, 0.1, 18), dark, 0, 0.04, 0);
      break;
    }
    case "camera":
      add(new THREE.BoxGeometry(0.78, 0.51, 0.52), dark, 0, 1.24, 0);
      add(
        new THREE.CylinderGeometry(0.2, 0.24, 0.35, 16),
        edge,
        0,
        1.24,
        0.42,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      add(
        new THREE.CylinderGeometry(0.12, 0.16, 0.14, 16),
        emit,
        0,
        1.24,
        0.65,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      for (const x of [-0.27, 0.27]) {
        add(
          new THREE.CylinderGeometry(0.21, 0.21, 0.1, 18),
          edge,
          x,
          1.62,
          -0.08,
          new THREE.Euler(0, 0, Math.PI / 2),
        );
        add(
          new THREE.TorusGeometry(0.14, 0.019, 4, 18),
          main,
          x,
          1.62,
          -0.15,
          new THREE.Euler(0, Math.PI / 2, 0),
        );
      }
      add(new THREE.BoxGeometry(0.28, 0.06, 0.16), main, 0, 1.54, 0);
      break;
    case "flag":
      add(new THREE.CylinderGeometry(0.03, 0.048, 2.45, 8), edge, 0, 1.22, 0);
      add(new THREE.ConeGeometry(0.06, 0.12, 7), emit, 0, 2.5, 0);
      const cloth = add(
        new THREE.PlaneGeometry(0.95, 0.58, 8, 4),
        main,
        -0.47,
        2.13,
        0,
        new THREE.Euler(0, 0, 0.03),
      );
      cloth.material.side = THREE.DoubleSide;
      break;
    case "vase":
      add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 18), dark, 0, 0.03, 0);
      add(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.16, 0),
            new THREE.Vector2(0.27, 0.23),
            new THREE.Vector2(0.3, 0.54),
            new THREE.Vector2(0.17, 0.78),
            new THREE.Vector2(0.14, 0.95),
            new THREE.Vector2(0.2, 1),
          ],
          24,
        ),
        main,
        0,
        0.16,
        0,
      );
      add(
        new THREE.TorusGeometry(0.19, 0.022, 5, 20),
        edge,
        0,
        1.17,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      break;
    case "table":
      add(new THREE.BoxGeometry(1.72, 0.12, 1.04), main, 0, 0.82, 0);
      add(new THREE.BoxGeometry(1.66, 0.025, 0.98), edge, 0, 0.895, 0);
      for (const x of [-0.71, 0.71])
        for (const z of [-0.39, 0.39])
          add(new THREE.BoxGeometry(0.075, 0.78, 0.075), dark, x, 0.4, z);
      break;
    case "robotcase":
      add(new THREE.BoxGeometry(1, 0.72, 0.66), main, 0, 0.39, 0);
      for (const x of [-0.37, 0.37])
        add(new THREE.BoxGeometry(0.07, 0.79, 0.7), edge, x, 0.39, 0);
      for (const z of [-0.24, 0.24])
        add(new THREE.BoxGeometry(0.36, 0.12, 0.035), emit, 0, 0.59, z);
      add(
        new THREE.TorusGeometry(0.15, 0.024, 5, 16),
        edge,
        0,
        0.78,
        0,
        new THREE.Euler(Math.PI / 2, 0, 0),
      );
      break;
  }
  g.userData.catalogueId = id;
  return g;
}
