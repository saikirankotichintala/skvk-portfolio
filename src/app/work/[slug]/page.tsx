import Image from "next/image";
import BackToWork from "@/components/BackToWork";
import { notFound } from "next/navigation";
import { projects, github } from "@/lib/content";
import { Artwork, Shelf, Tokenizer } from "@/components/Notebook";
import ArtisanDemo from "@/components/ArtisanDemo";
import { DiscussButton } from "@/components/StudioGuide";
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export function generateMetadata({ params }: { params: { slug: string } }) {
  const p = projects.find((p) => p.slug === params.slug);
  return {
    title: `${p?.name || "Project"} — Saikiran Kotichintala`,
    description: p?.description,
  };
}
export default function CaseStudy({ params }: { params: { slug: string } }) {
  const p = projects.find((p) => p.slug === params.slug);
  if (!p) notFound();
  return (
    <main className="case-page wrap">
      <BackToWork slug={p.slug} />
      <span className="eyebrow case-label">
        SAIKIRAN KOTICHINTALA / PROJECT {p.number}
      </span>
      <h1>
        {p.name}
        <span className="blue">.</span>
      </h1>
      <span className="eyebrow">{p.stack}</span>
      <Artwork kind={p.kind} />
      <p>{p.description}</p>
      <h2>The problem</h2>
      <p>{p.problem}</p>
      <h2>An engineering decision</h2>
      <p>{p.decision}</p>
      <h2 id={p.slug === "flights" ? "demo" : undefined}>Project evidence</h2>
      <p>{p.evidence}</p>
      {p.slug === "flights" && (
        <figure className="real-dashboard">
          <Image
            src="/studio/flight-dashboard.png"
            alt="Actual flight-price dashboard screenshot from the public repository"
            width={1200}
            height={750}
            sizes="(max-width:760px) 90vw, 900px"
          />
          <figcaption>
            Actual software screenshot from the project repository. The cover
            above is an AI-generated illustration.
          </figcaption>
        </figure>
      )}
      {p.slug === "pharmacy" && (
        <>
          <h2 id="demo">Try the inventory logic</h2>
          <p>
            This local simulation uses fixed sample data and excludes expired
            batches before applying first-in, first-out selection.
          </p>
          <Shelf />
        </>
      )}
      {p.slug === "tokenizer" && (
        <>
          <h2>Watch a word become tokens</h2>
          <p>
            Step through rules learned by the actual Python implementation,
            trained on the repository’s bundled corpus with 50 merges.
          </p>
          <Tokenizer />
        </>
      )}
      {p.slug === "artisan" && (
        <>
          <h2>A tag becomes a story</h2>
          <ArtisanDemo />
        </>
      )}
      <div className="case-actions">
        <DiscussButton topic={p.slug}>
          Ask about a similar project
        </DiscussButton>
        <a
          className="secondary"
          href={`${github}/${p.repo}`}
          target="_blank"
          rel="noreferrer"
        >
          View source ↗
        </a>
        <a
          className="text-link"
          href={`${github}/${p.repo}#readme`}
          target="_blank"
          rel="noreferrer"
        >
          Setup instructions ↗
        </a>
      </div>
    </main>
  );
}
