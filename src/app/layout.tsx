import type { Metadata } from "next";
import "./globals.css";
import StudioGuide from "@/components/StudioGuide";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: "Saikiran Kotichintala — Software & Data",
  description:
    "Portfolio of Saikiran Kotichintala, a B.Tech CS (AI & Data Science) student at Ramdeobaba University. Specializing in machine learning, data engineering, full-stack development, and AI-powered applications.",
  keywords: [
    "Saikiran Kotichintala",
    "AI engineer",
    "data science",
    "machine learning",
    "full stack developer",
    "Python",
    "React",
    "portfolio",
    "Nagpur",
    "Ramdeobaba University",
  ],
  authors: [{ name: "Saikiran Kotichintala" }],
  openGraph: {
    title: "Saikiran Kotichintala — Software & Data",
    description:
      "Building intelligent systems and full-stack applications powered by data and ML.",
    type: "website",
    images: [{ url: "/studio/studio-poster.webp", width: 1400, height: 876 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StudioGuide><PageTransition>{children}</PageTransition></StudioGuide>
      </body>
    </html>
  );
}
