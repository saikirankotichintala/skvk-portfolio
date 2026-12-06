"use client";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import ScrollFlow from "./ScrollFlow";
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
  return (
    <h2
      className={`scroll-title ${accent ? "scroll-title-accent" : ""}`}
      aria-label={`${first} ${second}`}
    >
      <span aria-hidden="true" className="scroll-title-line">
        {first}
      </span>
      <span aria-hidden="true" className="scroll-title-line">
        {second}
      </span>
    </h2>
  );
}

export function ScrollProject({
  slug,
  children,
}: {
  slug: string;
  number: string;
  children: ReactNode;
}) {
  return (
    <article className="scroll-project" data-sequence-project={slug}>
      <ScrollFlow className="project-row" id={`project-${slug}`} tabIndex={-1}>
        {children}
      </ScrollFlow>
    </article>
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
  return (
    <section className="contact-section wrap scroll-contact" id="contact">
      <ScrollFlow className="contact-flow">{children}</ScrollFlow>
    </section>
  );
}
