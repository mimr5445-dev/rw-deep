"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export function Sheet({
  title,
  label,
  close,
  children,
  wide = false,
}: {
  title: string;
  label: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    cb = useRef(close),
    id = useId();
  cb.current = close;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement,
      overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") cb.current();
      if (e.key === "Tab") {
        const els = Array.from(
          root.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input,textarea,select,[tabindex="0"]',
          ) ?? [],
        ).filter((e) => e.offsetParent !== null);
        const first = els[0],
          last = els[els.length - 1];
        if (!first) return;
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === root.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, []);
  return (
    <div
      className="m-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={root}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={"m-sheet " + (wide ? "wide" : "")}
      >
        <header>
          <div>
            <span>{label}</span>
            <h2 id={id}>{title}</h2>
          </div>
          <button className="m-icon" aria-label="إغلاق النافذة" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
