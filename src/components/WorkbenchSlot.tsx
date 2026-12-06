"use client";
import Image from "next/image";
import Link from "next/link";
import { useStudioGuide } from "./StudioGuide";
import { rememberProjectOrigin } from "@/lib/navigation";
export default function WorkbenchSlot({ name }: { name: "work" | "contact" }) {
  const guide = useStudioGuide();
  return (
    <div className={`sequence-slot sequence-slot-${name}`}>
      <div className="studio-caption">
        <span>
          {name === "work" ? "SCROLL TO FOLLOW THE GUIDE" : "YOUR NEXT PROJECT"}
        </span>
        <span>LIVE WORKBENCH</span>
      </div>
      <div className="studio-viewport" data-workbench-slot={name}>
        <Image
          className="sequence-poster"
          src="/studio/studio-poster.webp"
          alt="Saikiran’s brick-built guide and warmly lit maker’s workbench"
          fill
          sizes="(max-width:760px) 100vw, 45vw"
        />
      </div>
      <div className="sequence-slot-actions">
        <button
          className="text-link slot-speech"
          onClick={() => guide.launch()}
        >
          What are you trying to build? ↗
        </button>
        {name === "work" && (
          <div className="sequence-links">
            {[
              ["pharmacy", "Inventory"],
              ["artisan", "QR story"],
              ["tokenizer", "Tokenizer"],
            ].map(([slug, label]) => (
              <Link
                key={slug}
                href={`/work/${slug}#demo`}
                onClick={() => rememberProjectOrigin(slug)}
              >
                {label} ↗
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
