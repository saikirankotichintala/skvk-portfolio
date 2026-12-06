"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  Monitor,
  Camera,
  Sun,
  Box,
  Code2,
  Package,
  QrCode,
  ArrowUpRight,
} from "lucide-react";
import { useStudioGuide } from "./StudioGuide";
import { rememberProjectOrigin } from "@/lib/navigation";
import { initialSequence, type SequenceState } from "@/lib/choreography";
import type { Topic } from "@/lib/guide";
const Scene = dynamic(() => import("./StudioScene"), { ssr: false });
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
export default function StudioWorkbench() {
  const root = useRef<HTMLDivElement>(null),
    expandButton = useRef<HTMLButtonElement>(null),
    nativeActive = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const closeExpanded = useCallback(() => {
    setExpanded(false);
    if (document.fullscreenElement === root.current)
      void document.exitFullscreen().catch(() => {});
  }, []);
  const openExpanded = useCallback(() => {
    setExpanded(true);
    sequence.current.skipEntrance = true;
    void root.current?.requestFullscreen?.().catch(() => {});
  }, []);
  const guide = useStudioGuide(),
    router = useRouter(),
    reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(true),
    [supported, setSupported] = useState(false),
    [ready, setReady] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [cameraShot, setCameraShot] = useState(0);
  const [computerOn, setComputerOn] = useState(false);
  const toggleComputer = useCallback(
    () => setComputerOn((value) => !value),
    [],
  );
  const toggleLamp = useCallback(() => setLampOn((value) => !value), []);
  const hero = useRef<HTMLDivElement>(null),
    layer = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout>>();
  const sequence = useRef<SequenceState>({
    ...initialSequence,
    stock: [2, 3, 1],
  });
  const invalidate = useRef<() => void>(() => {}),
    refresh = useRef<() => void>(() => {});
  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      setSupported(Boolean(gl));
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setSupported(false);
    }
    return () => clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    const change = () => {
      if (document.fullscreenElement === root.current)
        nativeActive.current = true;
      else if (nativeActive.current) {
        nativeActive.current = false;
        setExpanded(false);
      }
    };
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusButton=expandButton.current;
    focusButton?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeExpanded();
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(
        root.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),a[href]",
        ) ?? [],
      );
      const first = controls[0],
        last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    refresh.current();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
      focusButton?.focus();
      refresh.current();
    };
  }, [expanded, closeExpanded]);
  const onReady = useCallback(() => {
    sequence.current.readyAt = performance.now();
    setReady(true);
    refresh.current();
  }, []);
  const onFailure = useCallback(() => {
    setEnabled(false);
    setSupported(false);
    setReady(false);
  }, []);
  const registerInvalidate = useCallback((value: () => void) => {
    invalidate.current = value;
  }, []);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const slot = hero.current;
      if (!slot) return;
      const state = sequence.current,
        rect = slot.getBoundingClientRect();
      state.mode = "hero";
      state.heroExit = 0;
      state.mobile = window.matchMedia("(max-width:760px)").matches;
      state.visible =
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        document.visibilityState !== "hidden";
      if (rect.bottom < 0 || window.location.hash || guide.open)
        state.skipEntrance = true;
      if (guide.open && !state.frozen)
        state.frozenPose = state.lastPose ? { ...state.lastPose } : undefined;
      state.frozen = guide.open;
      if (!guide.open) state.frozenPose = undefined;
      const live = ready && enabled && supported;
      if (layer.current) {
        layer.current.style.visibility = live ? "visible" : "hidden";
        layer.current.style.opacity = live ? "1" : "0";
      }
      if (live) slot.dataset.liveActive = "true";
      else delete slot.dataset.liveActive;
      if (state.visible) invalidate.current();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    refresh.current = schedule;
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [ready, enabled, supported, guide.open]);
  const select = useCallback(
    (topic: Topic) => {
      closeExpanded();
      rememberProjectOrigin(topic);
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => router.push(`/work/${topic}#demo`),
        reduced ? 0 : 220,
      );
    },
    [router, reduced, closeExpanded],
  );
  const objects = [
    { topic: "pharmacy" as Topic, label: "Inventory", icon: Package },
    { topic: "artisan" as Topic, label: "Artisan stories", icon: QrCode },
    { topic: "tokenizer" as Topic, label: "Tokenizer", icon: Code2 },
  ];
  return (
    <div
      ref={root}
      className={`studio-workbench choreography-hero ${expanded ? "workbench-expanded" : ""}`}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded ? true : undefined}
      aria-label={
        expanded ? "Interactive workbench full-screen view" : undefined
      }
    >
      <div className="studio-caption">
        <span>
          <i /> SAIKIRAN KOTICHINTALA / INTERACTIVE WORKBENCH
        </span>
        <button
          onClick={() => {
            setReady(false);
            sequence.current.skipEntrance = true;
            setEnabled(!enabled);
          }}
          disabled={!supported}
          aria-pressed={enabled && supported}
        >
          <Box size={13} />
          {enabled && supported ? "3D on" : "3D off"}
        </button>
        <button
          ref={expandButton}
          className="expand-workbench"
          onClick={expanded ? closeExpanded : openExpanded}
          aria-label={
            expanded ? "Close full-screen workbench" : "Expand workbench"
          }
          aria-expanded={expanded}
        >
          {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}{" "}
          {expanded ? "Close" : "Expand"}
        </button>
      </div>
      <div ref={hero} className="studio-viewport" data-workbench-slot="hero">
        <Image
          className="sequence-poster"
          src="/studio/studio-poster.webp"
          alt="Saikiran’s brick-built guide and warmly lit workbench with a medicine carton, laptop, and artisan tag"
          fill
          priority
          sizes={expanded ? "100vw" : "(max-width:760px) 100vw, 60vw"}
        />
        {supported && enabled && (
          <div
            ref={layer}
            className="main-sequence-canvas hero-scene"
            data-shared-main-canvas="true"
          >
            <Boundary onError={onFailure}>
              <Scene
                computerOn={computerOn}
                onComputerToggle={toggleComputer}
                cameraShot={cameraShot}
                lampOn={lampOn}
                onLampToggle={toggleLamp}
                phase={guide.phase}
                topic={guide.topic}
                sequence={sequence}
                reduced={Boolean(reduced)}
                onGuide={() => {
                  closeExpanded();
                  guide.launch();
                }}
                onSelect={select}
                onReady={onReady}
                onFailure={onFailure}
                registerInvalidate={registerInvalidate}
              />
            </Boundary>
          </div>
        )}
      </div>
      <div className="workbench-controls">
        <button
          className="text-link slot-speech"
          onClick={() => {
            closeExpanded();
            guide.launch();
          }}
        >
          What are you trying to build? <ArrowUpRight size={13} />
        </button>
        <button
          className="text-link lamp-toggle"
          aria-pressed={lampOn}
          disabled={!supported || !enabled}
          onClick={toggleLamp}
        >
          <Sun size={14} />
          {lampOn ? "Turn lamp off" : "Light the lamp"}
        </button>
        <button
          className="text-link camera-trigger"
          disabled={!supported || !enabled}
          onClick={() => setCameraShot((value) => value + 1)}
        >
          <Camera size={14} />
          Try camera flash
        </button>
        <button
          className="text-link display-toggle"
          aria-pressed={computerOn}
          disabled={!supported || !enabled}
          onClick={toggleComputer}
        >
          <Monitor size={14} />
          {computerOn ? "Turn display off" : "Turn display on"}
        </button>
      </div>
      <div className="desk-objects">
        {objects.map(({ topic, label, icon: Icon }) => (
          <button key={topic} onClick={() => select(topic)}>
            <Icon size={16} />
            <span>{label}</span>
            <ArrowUpRight size={12} />
          </button>
        ))}
      </div>
    </div>
  );
}
