"use client";
import dynamic from "next/dynamic";
import { Bot } from "lucide-react";
import {
  Component,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { studio, type GuideState, type Topic } from "@/lib/guide";
const ModelCanvas = dynamic(() => import("./GuideDockCanvas"), { ssr: false });
class ModelBoundary extends Component<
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
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(Boolean(gl));
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setSupported(false);
    }
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setSupported(false);
    setReady(false);
  }, []);
  // The canvas remounts after closing chat; keep its fallback until the new first frame.
  useEffect(() => {
    if (open) setReady(false);
  }, [open]);
  if (open) return null;
  return (
    <div
      className={`guide-dock compact-guide-dock live-model-dock ${ready ? "model-ready" : "model-loading"}`}
    >
      <div className="guide-model" aria-hidden="true">
        {supported && (
          <div className="guide-live-scene" style={{ opacity: ready ? 1 : 0 }}>
            <ModelBoundary onError={onFailure}>
              <ModelCanvas
                phase={phase}
                topic={topic}
                reduced={Boolean(reduced)}
                onActivate={onActivate}
                onReady={onReady}
                onFailure={onFailure}
              />
            </ModelBoundary>
          </div>
        )}
        {!ready && (
          <span className="guide-model-placeholder">
            <Bot size={42} strokeWidth={1.5} />
          </span>
        )}
      </div>
      <div className="guide-text-card">
      <button
        className="chat-launcher"
        onClick={onActivate}
        aria-label={`Open ${studio.botName}, automated portfolio guide`}
        aria-expanded={open}
      >
        Ask {studio.botName}
      </button>
      <span className="guide-disclosure">AUTOMATED PORTFOLIO GUIDE</span>
      </div>
    </div>
  );
}
