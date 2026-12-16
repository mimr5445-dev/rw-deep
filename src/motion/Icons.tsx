import {
  Footprints,
  Hand,
  MoveUp,
  Activity,
  PersonStanding,
  Armchair,
  ThumbsUp,
  ArrowDownToLine,
  ArrowUpRight,
  Zap,
  ArrowRightLeft,
} from "lucide-react";
import { CLIPS, type MotionId } from "./model";
export function MotionIcon({
  motion,
  size = 22,
}: {
  motion: MotionId;
  size?: number;
}) {
  const c = CLIPS[motion].icon;
  const Icon =
    c === "walk"
      ? Footprints
      : c === "run"
        ? Activity
        : c === "hand"
          ? Hand
          : c === "jump"
            ? MoveUp
            : c === "dance"
              ? Zap
              : c === "sit"
                ? Armchair
                : c === "thumb"
                  ? ThumbsUp
                  : c === "fall"
                    ? ArrowDownToLine
                    : c === "punch"
                      ? ArrowUpRight
                      : c === "nod"
                        ? ArrowRightLeft
                        : PersonStanding;
  return <Icon size={size} strokeWidth={1.6} />;
}
