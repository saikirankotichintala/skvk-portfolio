import Link from "next/link";
import Image from "next/image";
export const metadata = {
  title: "A sample artisan story — Saikiran Kotichintala",
  description:
    "A fictional artisan profile demonstrating QR-based storytelling.",
};
export default function Sample() {
  return (
    <main className="case-page wrap">
      <Link className="text-link" href="/work/artisan#demo">
        ← Back to the artisan project
      </Link>
      <span className="eyebrow case-label">FICTIONAL DEMO / ARTISAN STORY</span>
      <h1>
        Meera’s
        <br />
        weaving studio<span>.</span>
      </h1>
      <div className="sample-cover">
        <Image
          src="/studio/artisan-cover.webp"
          alt="Woven cotton textile and a blank cream tag on a warmly lit workshop table"
          fill
          sizes="90vw"
          priority
        />
      </div>
      <p>
        Handwoven cotton, patient hands, and patterns passed from one generation
        to the next.
      </p>
      <h2>Made slowly. Made with care.</h2>
      <p>
        This sample maker works with cotton and traditional hand weaving. The
        digital profile offers room to explain the craft behind a physical
        product.
      </p>
      <p className="demo-provenance">
        Meera is a fictional example. This profile does not represent a real
        artisan or an Amarswarup Foundation record.
      </p>
      <Link className="primary" href="/work/artisan#demo">
        Try the QR interaction ↗
      </Link>
    </main>
  );
}
