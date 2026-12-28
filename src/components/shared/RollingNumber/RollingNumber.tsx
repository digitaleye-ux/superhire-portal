import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import s from "./RollingNumber.module.css";

export interface RollingNumberProps {
  value: string | number;
  rollOnMount?: boolean;
  className?: string;
}

function parseNumericValue(text: string): number {
  const cleaned = text.replace(/[^0-9.-]/g, "");
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function toZeroMask(text: string): string {
  return text.replace(/\d/g, "0");
}

export function RollingNumber({
  value,
  rollOnMount = true,
  className,
}: RollingNumberProps) {
  const nextText = String(value);
  const initialPrev = rollOnMount ? toZeroMask(nextText) : nextText;
  const prevRef = useRef<string>(nextText);
  const [transition, setTransition] = useState<{
    prev: string;
    next: string;
    dir: 1 | -1;
    seq: number;
  }>(() => ({
    prev: initialPrev,
    next: nextText,
    dir: 1,
    seq: rollOnMount && initialPrev !== nextText ? 1 : 0,
  }));

  useEffect(() => {
    const prevText = prevRef.current;
    if (prevText === nextText) return;
    const prevNum = parseNumericValue(prevText);
    const nextNum = parseNumericValue(nextText);
    const dir: 1 | -1 = nextNum >= prevNum ? 1 : -1;
    prevRef.current = nextText;
    setTransition((curr) => ({
      prev: prevText,
      next: nextText,
      dir,
      seq: curr.seq + 1,
    }));
  }, [nextText]);

  const { prev, next, dir, seq } = transition;
  const isAnimating = seq > 0 && prev !== next;
  const isMountRoll = rollOnMount && seq === 1;
  const sameLength = prev.length === next.length;

  const rootStyle = {
    "--rolling-dir": dir,
  } as CSSProperties;

  let slotIndex = 0;

  return (
    <span
      className={[s.root, isAnimating ? s.animating : "", className]
        .filter(Boolean)
        .join(" ")}
      style={rootStyle}
    >
      <span className={s.srOnly}>{nextText}</span>
      {Array.from(next).map((ch, i) => {
        const isDigit = /\d/.test(ch);
        const isUnchanged =
          !isAnimating ||
          !isDigit ||
          (!isMountRoll && sameLength && prev[i] === ch);
        if (isUnchanged) {
          return (
            <span key={`s-${i}`} aria-hidden="true">
              {ch}
            </span>
          );
        }

        const oldCh = sameLength
          ? prev[i]
          : prev[prev.length - (next.length - i)];
        const staggerStyle = {
          "--rolling-i": Math.min(slotIndex++, 10),
        } as CSSProperties;

        return (
          <span
            key={`a-${seq}-${i}`}
            className={s.slot}
            style={staggerStyle}
            aria-hidden="true"
          >
            {oldCh !== undefined && (
              <span className={s.old} aria-hidden="true">
                {oldCh}
              </span>
            )}
            <span className={s.new}>{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

export default RollingNumber;
