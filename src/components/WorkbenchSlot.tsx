"use client";
import Image from "next/image";
import { useStudioGuide } from "./StudioGuide";
import { studio } from "@/lib/guide";
export default function WorkbenchSlot({ name }: { name: "work" | "contact" }) {
  const guide = useStudioGuide();
  return (
    <div className="contact-guide" data-guide-location={name}>
      <Image
        src="/studio/guide-avatar.webp"
        alt="Rink’s, Saikiran’s automated portfolio guide"
        width={88}
        height={88}
      />
      <div>
        <span className="eyebrow">{studio.botName} · AUTOMATED GUIDE</span>
        <h3>Have something in mind?</h3>
        <p>Explore the work or shape your project idea.</p>
        <button className="secondary" onClick={() => guide.launch()}>
          Talk with {studio.botName}
        </button>
      </div>
    </div>
  );
}
