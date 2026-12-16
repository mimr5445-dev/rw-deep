import Workstation from "@/studio/workstation";
import "./studio.css";
import "./refinements.css";
import "./release.css";
export const metadata = {
  title: "Rakan WS 2.1 — استوديو الإخراج",
  description:
    "مساحة إخراج سينمائي للمحمول: لقطات مترابطة وكاميرا قابلة للتحرير وصوت متزامن وتصدير فيديو.",
};
export default function Studio() {
  return <Workstation />;
}
