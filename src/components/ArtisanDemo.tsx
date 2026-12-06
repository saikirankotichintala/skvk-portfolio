"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
export default function ArtisanDemo({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [qr, setQr] = useState(""),
    [url, setUrl] = useState(""),
    [opened, setOpened] = useState(false),
    [local, setLocal] = useState(false);
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const destination = new URL("/sample/artisan", base).href;
    setUrl(destination);
    setLocal(/localhost|127\.0\.0\.1/.test(base));
    QRCode.toDataURL(destination, {
      width: 240,
      margin: 4,
      color: { dark: "#171719", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then(setQr)
      .catch(() => setQr(""));
  }, []);
  return (
    <div
      className={`artisan-demo ${compact ? "artisan-compact" : ""}`}
      id={compact ? undefined : "demo"}
    >
      <div className="qr-tag">
        <span>ONE OBJECT. A WHOLE STORY.</span>
        <div className={`qr-code ${opened ? "scanned" : ""}`}>
          {qr ? (
            <Image
              src={qr}
              alt="Scannable QR code opening the fictional artisan sample profile"
              width={200}
              height={200}
              unoptimized
            />
          ) : (
            <span>Preparing sample tag…</span>
          )}
        </div>
        <button className="primary small" onClick={() => setOpened(true)}>
          Open sample profile ↗
        </button>
        <Link href="/sample/artisan" className="text-link">
          Open on a separate page ↗
        </Link>
      </div>
      <div className="artisan-story" aria-live="polite">
        {opened ? (
          <>
            <span className="eyebrow">FICTIONAL DEMO PROFILE</span>
            <h3>Meera’s weaving studio</h3>
            <p>
              Handwoven cotton, patient hands, and patterns passed from one
              generation to the next.
            </p>
            <dl>
              <dt>Craft</dt>
              <dd>Hand weaving</dd>
              <dt>Material</dt>
              <dd>Cotton</dd>
            </dl>
            <p>
              This fictional profile demonstrates the tag-to-story interaction.
              It does not represent a real artisan or foundation record.
            </p>
          </>
        ) : (
          <>
            <span className="eyebrow">FROM PHYSICAL TO DIGITAL</span>
            <h3>
              The story behind
              <br />
              the stitches.
            </h3>
            <p>
              Scan the tag with another device, or open the sample profile here.
              Both lead to the same fictional maker and story.
            </p>
          </>
        )}
        {local && (
          <p className="demo-provenance">
            Local preview: this QR points to {url}. Another phone needs a
            deployed address or a reachable local-network URL. The button works
            on this device.
          </p>
        )}
      </div>
    </div>
  );
}
