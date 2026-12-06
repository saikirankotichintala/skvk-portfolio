"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { createPortal } from "react-dom";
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
import { Box, Code2, Package, QrCode, ArrowUpRight } from "lucide-react";
import { useStudioGuide } from "./StudioGuide";
import { rememberProjectOrigin } from "@/lib/navigation";
import {
  clamp,
  initialSequence,
  selectProjectPose,
  type SequenceState,
} from "@/lib/choreography";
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
  const guide = useStudioGuide(),
    router = useRouter(),
    reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(true),
    [supported, setSupported] = useState(false),
    [ready, setReady] = useState(false);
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
    if (!hero.current) return;
    let frame = 0;
    let previousSlot: HTMLElement | null = null;
    let fade: Animation | undefined;
    const update = () => {
      frame = 0;
      const state = sequence.current;
      const height = window.innerHeight;
      const heroSlot = hero.current!;
      const work = document.querySelector<HTMLElement>(
        '[data-workbench-slot="work"]',
      );
      const contact = document.querySelector<HTMLElement>(
        '[data-workbench-slot="contact"]',
      );
      const workSection = document.querySelector<HTMLElement>("#work");
      const contactSection = document.querySelector<HTMLElement>("#contact");
      const mobile = window.matchMedia("(max-width:760px)").matches;
      state.mobile = mobile;
      let slot: HTMLElement = heroSlot;
      let mode: SequenceState["mode"] = "hero",
        progress = 0;
      const contactRect = contactSection?.getBoundingClientRect(),
        workRect = workSection?.getBoundingClientRect();
      if (
        contact &&
        contactRect &&
        contactRect.top < height * 0.85 &&
        contactRect.bottom > 0
      ) {
        slot = contact;
        mode = "contact";
        progress = clamp((height * 0.85 - contactRect.top) / (height * 0.5));
      } else if (
        !mobile &&
        work &&
        workRect &&
        workRect.top < height * 0.7 &&
        workRect.bottom > height * 0.2
      ) {
        slot = work;
        const rows = Array.from(
          document.querySelectorAll<HTMLElement>("[data-sequence-project]"),
        ).map((row) => ({
          topic: row.dataset.sequenceProject as Topic,
          top: row.getBoundingClientRect().top,
        }));
        const selected = selectProjectPose(rows, height);
        mode = selected.mode;
        progress = selected.progress;
      }
      const heroRect = heroSlot.getBoundingClientRect();
      state.heroExit = clamp(
        -heroRect.top / Math.max(heroRect.height * 0.65, 1),
      );
      if (heroRect.bottom < 0 || window.location.hash || guide.open)
        state.skipEntrance = true;
      if (guide.open) {
        if (!state.frozen)
          state.frozenPose = state.lastPose ? { ...state.lastPose } : undefined;
        state.frozen = true;
        state.skipEntrance = true;
        if (previousSlot) slot = previousSlot;
      } else {
        state.frozen = false;
        state.frozenPose = undefined;
        state.mode = mode;
        state.progress = progress;
      }
      const rect = slot.getBoundingClientRect();
      state.visible =
        rect.bottom > 0 &&
        rect.top < height &&
        document.visibilityState !== "hidden";
      if (layer.current) {
        Object.assign(layer.current.style, {
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          visibility:
            state.visible && enabled && supported && ready
              ? "visible"
              : "hidden",
          opacity: ready ? "1" : "0",
        });
      }
      if (slot !== previousSlot) {
        if (previousSlot) delete previousSlot.dataset.liveActive;
        fade?.cancel();
        if (ready && layer.current?.animate)
          fade = layer.current.animate([{ opacity: 0.25 }, { opacity: 1 }], {
            duration: reduced ? 0 : 220,
            easing: "ease-out",
          });
        previousSlot = slot;
      }
      if (ready && enabled && supported && state.visible)
        slot.dataset.liveActive = "true";
      else delete slot.dataset.liveActive;
      if (state.visible) invalidate.current();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const inventory = (event: Event) => {
      const detail = (event as CustomEvent<{ sale: number; stock: number[] }>)
        .detail;
      if (!detail) return;
      if (detail.sale > sequence.current.sale)
        sequence.current.saleAt = performance.now();
      sequence.current.sale = detail.sale;
      sequence.current.stock = detail.stock;
      invalidate.current();
    };
    refresh.current = schedule;
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("portfolio:inventory", inventory);
    return () => {
      cancelAnimationFrame(frame);
      fade?.cancel();
      if (previousSlot) delete previousSlot.dataset.liveActive;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("portfolio:inventory", inventory);
    };
  }, [enabled, supported, ready, guide.open, reduced]);
  const select = useCallback(
    (topic: Topic) => {
      rememberProjectOrigin(topic);
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => router.push(`/work/${topic}#demo`),
        reduced ? 0 : 220,
      );
    },
    [router, reduced],
  );
  const objects = [
    { topic: "pharmacy" as Topic, label: "Inventory", icon: Package },
    { topic: "artisan" as Topic, label: "Artisan stories", icon: QrCode },
    { topic: "tokenizer" as Topic, label: "Tokenizer", icon: Code2 },
  ];
  return (
    <div className="studio-workbench choreography-hero">
      <div className="studio-caption">
        <span>
          <i /> SAIKIRAN KOTICHINTALA / INTERACTIVE WORKBENCH
        </span>
        <button
          onClick={() => setEnabled(!enabled)}
          disabled={!supported}
          aria-pressed={enabled && supported}
        >
          <Box size={13} />
          {enabled && supported ? "3D on" : "3D off"}
        </button>
      </div>
      <div ref={hero} className="studio-viewport" data-workbench-slot="hero">
        <Image
          className="sequence-poster"
          src="/studio/studio-poster.webp"
          alt="Saikiran’s brick-built guide and warmly lit workbench with a medicine carton, laptop, and artisan tag"
          fill
          priority
          sizes="(max-width:760px) 100vw, 55vw"
        />
      </div>
      <button className="text-link slot-speech" onClick={() => guide.launch()}>
        What are you trying to build? <ArrowUpRight size={13} />
      </button>
      <div className="desk-objects">
        {objects.map(({ topic, label, icon: Icon }) => (
          <button key={topic} onClick={() => select(topic)}>
            <Icon size={16} />
            <span>{label}</span>
            <ArrowUpRight size={12} />
          </button>
        ))}
      </div>
      {supported &&
        enabled &&
        createPortal(
          <div
            ref={layer}
            className="main-sequence-canvas"
            data-shared-main-canvas="true"
          >
            <Boundary onError={onFailure}>
              <Scene
                phase={guide.phase}
                topic={guide.topic}
                sequence={sequence}
                reduced={Boolean(reduced)}
                onGuide={() => guide.launch()}
                onSelect={select}
                onReady={onReady}
                onFailure={onFailure}
                registerInvalidate={registerInvalidate}
              />
            </Boundary>
            <button className="sequence-speech" onClick={() => guide.launch()}>
              What are you trying to build? <ArrowUpRight size={13} />
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
