"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
const steps = [
  {
    name: "Understand",
    text: "Start with the people, the current workflow, and the change that would make their work easier.",
  },
  {
    name: "Build",
    text: "Choose a practical first scope, make the software usable, and keep the technical decisions visible.",
  },
  {
    name: "Refine",
    text: "Try the workflow, review what works, and decide what should improve next.",
  },
];
export default function ProcessNotes() {
  const [selected, setSelected] = useState(0);
  const reduced = useReducedMotion();
  return (
    <div className="process-notes">
      <span className="eyebrow">HOW I APPROACH A PROJECT</span>
      {steps.map((step, index) => (
        <div key={step.name}>
          <button
            aria-expanded={selected === index}
            aria-controls={`process-${index}`}
            onClick={() => setSelected(selected === index ? -1 : index)}
          >
            <span>0{index + 1}</span>
            {step.name}
            <motion.span
              animate={{ rotate: selected === index ? 45 : 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
            >
              +
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {selected === index && (
              <motion.div
                id={`process-${index}`}
                initial={{
                  height: reduced ? "auto" : 0,
                  opacity: reduced ? 1 : 0,
                }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: reduced ? "auto" : 0, opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.24 }}
              >
                <p>{step.text}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
