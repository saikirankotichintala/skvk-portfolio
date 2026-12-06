"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { decodeTokens, tokenSteps } from "@/lib/tokenizer";
export default function TokenizerDemo({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [word, setWord] = useState("building"),
    [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const states = tokenSteps(word),
    current = states[Math.min(step, states.length - 1)];
  function next() {
    setStep((s) => Math.min(s + 1, states.length - 1));
  }
  function reset() {
    setStep(0);
  }
  return (
    <div
      className={`tokenizer ${compact ? "tokenizer-compact" : ""}`}
      id={compact ? undefined : "demo"}
    >
      <div className="lab-top">
        <span>THE TOKENIZER / TRY IT YOURSELF</span>
        <span>50 LEARNED RULES</span>
      </div>
      <label htmlFor="token-word">A word, taken apart.</label>
      <input
        id="token-word"
        value={word}
        maxLength={24}
        onChange={(e) => {
          reset();
          setWord(e.target.value);
        }}
        spellCheck={false}
        autoComplete="off"
      />
      <p className="muted">
        One lowercase word, a–z, up to 24 letters. Other input is rejected. ␣
        marks the end of a word.
      </p>
      {current ? (
        <>
          <div className="token-tray" aria-label="Current tokens">
            <AnimatePresence initial={false}>
              {current.tokens.map((token, index) => (
                <motion.span
                  key={token.id}
                  layout={!reduced}
                  initial={{
                    opacity: reduced ? 1 : 0,
                    scale: reduced ? 1 : 0.8,
                    x: reduced ? 0 : -6,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    x: 0,
                  }}
                  exit={{ opacity: 0, scale: reduced ? 1 : 0.5 }}
                  className={
                    current.matching.includes(index) ? "next-match" : ""
                  }
                  transition={{ duration: reduced ? 0 : 0.28 }}
                >
                  {token.text.replace("</w>", "␣")}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
          <div className="token-info" aria-live="polite">
            <span>
              {current.pair
                ? `Next: ${current.pair.join(" + ").replace("</w>", "␣")}`
                : "All applicable rules complete"}
            </span>
            <span>
              STEP {step} / {states.length - 1}
            </span>
          </div>
          <div className="actions">
            <button
              className="secondary small"
              disabled={!step}
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft size={14} /> Previous
            </button>
            <button
              className="primary small"
              disabled={step >= states.length - 1}
              onClick={next}
            >
              Next merge <ArrowRight size={14} />
            </button>
            <button
              className="secondary small"
              onClick={reset}
              aria-label="Reset tokenizer"
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
          <p className="decoded">
            DECODED / <strong>{decodeTokens(current.tokens)}</strong>
          </p>
        </>
      ) : (
        <p role="status" className="input-error">
          Enter one lowercase word using a–z to begin.
        </p>
      )}
      <p className="demo-provenance">
        Rules trained with Sai’s Python tokenizer on its bundled{" "}
        <code>alice.txt</code>, using the CLI default of 50 merges.{" "}
        <a
          href="https://github.com/saikirankotichintala/bpe_tokenizer/blob/main/src/tokenizer.py"
          target="_blank"
          rel="noreferrer"
        >
          Inspect the implementation ↗
        </a>
      </p>
    </div>
  );
}
