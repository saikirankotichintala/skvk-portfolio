"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
export default function BackToWork({ slug }: { slug: string }) {
  const router = useRouter();
  return (
    <Link
      className="text-link"
      href="/#work"
      onClick={(event) => {
        try {
          const raw = sessionStorage.getItem("sai-project-origin");
          if (!raw) return;
          const saved = JSON.parse(raw);
          if (saved.slug !== slug) return;
          event.preventDefault();
          sessionStorage.setItem("sai-restore-work", raw);
          router.push("/", { scroll: false });
        } catch {}
      }}
    >
      ← Back to selected work
    </Link>
  );
}
