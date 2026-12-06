"use client";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
const covers: Record<string, { src: string; alt: string }> = {
  shelf: {
    src: "/studio/pharmacy-cover.webp",
    alt: "AI-generated illustration of a miniature pharmacy shelf with cream cartons and an orange expiry marker",
  },
  tag: {
    src: "/studio/artisan-cover.webp",
    alt: "AI-generated illustration of handwoven cotton and a cream artisan tag under warm light",
  },
  tokens: {
    src: "/studio/tokenizer-cover.webp",
    alt: "AI-generated illustration of tactile letterpress blocks joining into token-like pairs",
  },
  flight: {
    src: "/studio/flight-cover.webp",
    alt: "AI-generated illustration of a miniature airplane, boarding pass, and sculptural route arcs",
  },
};
export default function ProjectArtwork({ kind }: { kind: string }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 170, damping: 24 }),
    rotateY = useSpring(y, { stiffness: 170, damping: 24 });
  const cover = covers[kind] || covers.tokens;
  return (
    <motion.div
      className={`artwork ${kind} generated-cover`}
      style={{
        rotateX: reduced ? 0 : rotateX,
        rotateY: reduced ? 0 : rotateY,
        transformPerspective: 900,
      }}
      onPointerMove={(event) => {
        if (reduced || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        x.set(-((event.clientY - bounds.top) / bounds.height - 0.5) * 6);
        y.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <div className="cover-parallax">
        <Image
          src={cover.src}
          fill
          sizes="(max-width:760px) calc(100vw - 40px), (max-width:1200px) 45vw, 560px"
          alt={cover.alt}
        />
      </div>
      <span className="cover-caption">
        ILLUSTRATED PROJECT COVER <span>↗</span>
      </span>
    </motion.div>
  );
}
