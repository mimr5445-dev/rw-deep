"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { totalTime, clamp, type MotionFilm } from "./model";
import { MotionAudio } from "./audio";
export function useMotionClock(film: MotionFilm, notify: (m: string) => void) {
  const [time, setTime] = useState(0),
    [playing, setPlaying] = useState(false),
    [loop, setLoop] = useState(true),
    [sound, setSound] = useState(false);
  const f = useRef(film),
    stamp = useRef(0),
    clock = useRef(0),
    raf = useRef(0),
    running = useRef(false),
    looping = useRef(true),
    audio = useRef<MotionAudio | null>(null),
    hasSound = useRef(false),
    nonce = useRef(0),
    timer = useRef(0),
    offset = useRef(0),
    audioStart = useRef(0),
    paused = useRef(0);
  f.current = film;
  looping.current = loop;
  hasSound.current = sound;
  const pause = useCallback(() => {
    ++nonce.current;
    running.current = false;
    cancelAnimationFrame(raf.current);
    audio.current?.stop();
    setPlaying(false);
  }, []);
  const seek = useCallback(
    (t: number) => {
      pause();
      clock.current = clamp(t, 0, totalTime(f.current));
      setTime(clock.current);
    },
    [pause],
  );
  const play = useCallback(
    async (from?: number) => {
      pause();
      const n = ++nonce.current;
      const length = totalTime(f.current);
      offset.current =
        from === undefined
          ? clock.current >= length - 0.001
            ? 0
            : clock.current
          : clamp(from, 0, length);
      let readyAudio = false;
      if (hasSound.current) {
        try {
          if (!audio.current) audio.current = new MotionAudio();
          await audio.current.prepare(f.current.sound);
          readyAudio = true;
        } catch {
          notify("الصوت غير متاح هنا. المعاينة مستمرة دون صوت.");
        }
      }
      if (n !== nonce.current) return;
      stamp.current = performance.now();
      audioStart.current =
        readyAudio && audio.current ? audio.current.ctx.currentTime : 0;
      if (readyAudio) audio.current?.play(f.current, offset.current);
      running.current = true;
      setPlaying(true);
      const tick = () => {
        if (!running.current) return;
        const elapsed =
          readyAudio && audio.current
            ? audio.current.ctx.currentTime - audioStart.current
            : (performance.now() - stamp.current) / 1000;
        const length = totalTime(f.current);
        let t = offset.current + elapsed;
        if (t >= length) {
          if (looping.current) {
            t = 0;
            stamp.current = performance.now();
            offset.current = 0;
            if (readyAudio && audio.current) {
              audioStart.current = audio.current.ctx.currentTime;
              audio.current.play(f.current, 0);
            }
          } else {
            clock.current = length;
            setTime(length);
            pause();
            return;
          }
        }
        clock.current = t;
        if (performance.now() - timer.current > 30) {
          setTime(t);
          timer.current = performance.now();
        }
        raf.current = requestAnimationFrame(tick);
      };
      tick();
    },
    [notify, pause],
  );
  const toggle = () => {
    if (running.current) pause();
    else void play();
  };
  const toggleSound = async () => {
    const next = !hasSound.current;
    setSound(next);
    hasSound.current = next;
    if (!next) {
      audio.current?.stop();
      return;
    }
    if (running.current) void play(clock.current);
  };
  useEffect(() => {
    const hide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      pause();
      audio.current?.dispose();
      audio.current = null;
    };
  }, [pause]);
  return {
    time,
    playing,
    loop,
    setLoop,
    sound,
    toggleSound,
    play,
    pause,
    seek,
    toggle,
  };
}
export type MotionClock = ReturnType<typeof useMotionClock>;
