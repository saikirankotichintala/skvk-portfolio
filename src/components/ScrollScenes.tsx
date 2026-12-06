"use client";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";

export function ScrollHeading({
  first,
  second,
  accent = false,
}: {
  first: string;
  second: string;
  accent?: boolean;
}) {
  const target = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const firstX = useTransform(scrollYProgress, [0, 0.4, 1], [-36, 0, 12]);
  const secondX = useTransform(scrollYProgress, [0, 0.4, 1], [42, 0, -16]);
  return (
    <h2
      ref={target}
      className={`scroll-title ${accent ? "scroll-title-accent" : ""}`}
      aria-label={`${first} ${second}`}
    >
      <motion.span
        aria-hidden="true"
        className="scroll-title-line"
        style={{ x: reduced ? 0 : firstX }}
      >
        {first}
      </motion.span>
      <motion.span
        aria-hidden="true"
        className="scroll-title-line"
        style={{ x: reduced ? 0 : secondX }}
      >
        {second}
      </motion.span>
    </h2>
  );
}

export function ScrollProject({
  slug,
  number,
  children,
}: {
  slug: string;
  number: string;
  children: ReactNode;
}) {
  const target = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 0.4, 1], [60, 0, -24]);
  const rotateX = useTransform(scrollYProgress, [0, 0.4, 1], [7, 0, -3]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 1], [0.93, 1, 0.98]);
  const numberY = useTransform(scrollYProgress, [0, 1], [20, -35]);
  return (
    <motion.article
      ref={target}
      className="scroll-project"
      data-sequence-project={slug}
      style={{
        y: reduced ? 0 : y,
        rotateX: reduced ? 0 : rotateX,
        scale: reduced ? 1 : scale,
        transformPerspective: 1200,
      }}
    >
      <motion.span
        className="project-depth-number"
        aria-hidden="true"
        style={{ y: reduced ? 0 : numberY }}
      >
        {number}
      </motion.span>
      <div className="project-row" id={`project-${slug}`} tabIndex={-1}>
        {children}
      </div>
    </motion.article>
  );
}

export function SkillsRibbon() {
  const target = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const firstX = useTransform(scrollYProgress, [0, 1], [-30, -180]);
  const secondX = useTransform(scrollYProgress, [0, 1], [-130, -10]);
  const skills = [
    "Python",
    "FastAPI",
    "React",
    "PostgreSQL",
    "Machine Learning",
  ];
  return (
    <div
      className="skills-ribbon"
      ref={target}
      aria-label="Software capabilities: APIs, automation, web apps, and data tools. Technologies: Python, FastAPI, React, PostgreSQL, and machine learning."
    >
      <div className="ribbon-meta wrap">
        <span>SOFTWARE THAT MOVES WORK FORWARD</span>
        <a href="#work">
          Explore the projects <ArrowDown size={12} />
        </a>
      </div>
      <div className="ribbon-window" aria-hidden="true">
        <motion.div
          className="ribbon-large"
          style={{ x: reduced ? 0 : firstX }}
        >
          {[0, 1].map((copy) => (
            <span key={copy}>
              APIs <i>✳</i> AUTOMATION <i>✳</i> WEB APPS <i>✳</i> DATA TOOLS{" "}
              <i>✳</i>{" "}
            </span>
          ))}
        </motion.div>
        <motion.div
          className="ribbon-small"
          style={{ x: reduced ? 0 : secondX }}
        >
          {[0, 1, 2].map((copy) => (
            <span key={copy}>
              {skills.map((skill) => (
                <span key={skill}>
                  {skill}
                  <i> / </i>
                </span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export function ScrollContact({ children }: { children: ReactNode }) {
  const target = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "center center"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [65, 0]);
  const arrowTurn = useTransform(scrollYProgress, [0, 1], [-30, 0]);
  return (
    <motion.section
      ref={target}
      className="contact-section wrap scroll-contact"
      id="contact"
      style={{ scale: reduced ? 1 : scale, y: reduced ? 0 : y }}
    >
      <motion.span
        className="contact-motion-mark"
        aria-hidden="true"
        style={{ rotate: reduced ? 0 : arrowTurn }}
      >
        ↗
      </motion.span>
      {children}
    </motion.section>
  );
}
