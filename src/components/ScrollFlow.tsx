"use client";
import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/** The outer frame stays in document flow; only its contents follow scrolling. */
export default function ScrollFlow({
  children,
  className = "",
  id,
  tabIndex,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  tabIndex?: number;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 28,
    mass: 0.5,
  });
  const y = useTransform(progress, [0, 0.28, 0.72, 1], [28, 0, 0, -20]);
  const opacity = useTransform(
    progress,
    [0, 0.22, 0.78, 1],
    [0.88, 1, 1, 0.92],
  );
  return (
    <div
      ref={target}
      className={`scroll-flow ${className}`}
      id={id}
      tabIndex={tabIndex}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setFocused(false);
      }}
    >
      <motion.div
        className="scroll-flow-content"
        style={{
          y: reduced || focused ? 0 : y,
          opacity: reduced || focused ? 1 : opacity,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
