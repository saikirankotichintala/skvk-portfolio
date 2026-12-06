"use client";
import dynamic from "next/dynamic";
import { Component, ReactNode, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import type { GuideState, Topic } from "@/lib/guide";
const ModelCanvas = dynamic(() => import("./GuideDockCanvas"), { ssr: false });
class Boundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function GuideDock({
  open,
  phase,
  topic,
  onActivate,
}: {
  open: boolean;
  phase: GuideState["phase"];
  topic: Topic | null;
  onActivate: () => void;
}) {
  const [supported, setSupported] = useState(false),
    [ready, setReady] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setSupported(false);
    }
  }, []);
  const onReady = useCallback(() => setReady(true), []),
    onFailure = useCallback(() => {
      setSupported(false);
      setReady(false);
    }, []);
  if (open) return null;
  return (
    <div className={`guide-dock ${ready ? "model-ready" : "model-loading"}`}>
      <div className="guide-model" aria-hidden="true">
        {supported && (
          <Boundary onError={onFailure}>
            <ModelCanvas
              phase={phase}
              topic={topic}
              reduced={Boolean(reduced)}
              onActivate={onActivate}
              onReady={onReady}
              onFailure={onFailure}
            />
          </Boundary>
        )}
        {!ready && (
          <span className="guide-model-placeholder">
            <Image
              src="/studio/guide-avatar.webp"
              alt=""
              width={72}
              height={72}
            />
          </span>
        )}
      </div>
      <button
        className="chat-launcher"
        onClick={onActivate}
        aria-label="Open automated portfolio guide"
        aria-expanded={open}
      >
        <span>Ask a question</span>
        <ArrowUpRight size={13} />
      </button>
      <span className="guide-disclosure">PORTFOLIO GUIDE · AUTOMATED</span>
    </div>
  );
}
