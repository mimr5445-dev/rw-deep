import MotionStudio from "@/motion/Studio";
import "./motion.css";
export const metadata = {
  manifest: "/motion/manifest.webmanifest",
  icons: { icon: "/motion/icon.svg", apple: "/motion/icon-192.png" },
  title: "RAKAN MOTION — استوديو الحركة ثلاثي الأبعاد",
  description:
    "استوديو مستقل بشخصيات ذات هياكل عظمية ومقاطع مشي وركض وقفز وتحية. ركّب الأداء، وغيّر السرعة، وصدّر المشهد.",
};
export default function MotionPage() {
  return <MotionStudio />;
}
