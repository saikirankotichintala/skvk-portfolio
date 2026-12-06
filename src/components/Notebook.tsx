"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDown,
  Github,
  Menu,
  X,
  Package,
  QrCode,
  BarChart3,
} from "lucide-react";
import { ScrollHeading, ScrollProject, ScrollContact } from "./ScrollScenes";
import ProjectArtwork from "./ProjectArtwork";
import { projects, github, services } from "@/lib/content";
import { rememberProjectOrigin } from "@/lib/navigation";
import { studio } from "@/lib/guide";
import { DiscussButton } from "./StudioGuide";
import StudioWorkbench from "./StudioWorkbench";
import WorkbenchSlot from "./WorkbenchSlot";
import InlineInventory from "./InlineInventory";
import ArtisanDemo from "./ArtisanDemo";
import InventoryShelf from "./InventoryShelf";
import TokenizerDemo from "./TokenizerDemo";
export const Shelf = InventoryShelf;
export const Tokenizer = TokenizerDemo;
export const Artwork = ProjectArtwork;
const icons = { pharmacy: Package, artisan: QrCode, flights: BarChart3 };

export default function Notebook() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("sai-restore-work");
      if (!raw) return;
      sessionStorage.removeItem("sai-restore-work");
      const saved = JSON.parse(raw);
      requestAnimationFrame(() => {
        window.scrollTo({
          top: Number(saved.y) || 0,
          behavior: "instant" as ScrollBehavior,
        });
        document
          .getElementById(`project-${saved.slug}`)
          ?.focus({ preventScroll: true });
      });
    } catch {}
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header wrap">
        <Link className="wordmark" href="/">
          <span className="studio-mark">SK</span>
          <span>
            Saikiran Kotichintala<small>SOFTWARE / AI & DATA SCIENCE</small>
          </span>
        </Link>
        <button
          className="mobile-toggle"
          onClick={() => setMenu(!menu)}
          aria-label="Toggle navigation"
          aria-expanded={menu}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? "open" : ""}>
          {[
            ["Work", "#work"],
            ["Services", "#services"],
            ["About", "#about"],
          ].map(([label, href]) => (
            <a key={label} href={href} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
          <a
            className="github-nav"
            href={github}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={16} />
            GitHub
            <ArrowUpRight size={12} />
          </a>
          <DiscussButton className="nav-cta">Discuss a project</DiscussButton>
        </nav>
      </header>
      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow status">
              <i /> NAGPUR, INDIA
            </span>
            <h1 className="name-heading">
              Saikiran
              <br />
              Kotichintala<span>.</span>
            </h1>
            <p className="hero-positioning">
              I build inventory tools, web apps, and dashboards.
            </p>
            <p className="hero-description">
              Try a working demo or tell my studio guide what you’d like to
              build.
            </p>
            <div className="actions">
              <DiscussButton />
              <a className="text-link" href="#work">
                View projects <ArrowDown size={15} />
              </a>
            </div>
          </div>
          <StudioWorkbench />
        </section>
        <section className="work wrap" id="work">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / SELECTED WORK</span>
              <ScrollHeading
                first="Selected work."
                second="Try it for yourself."
              />
            </div>
            <p>
              Four projects, with working demos
              <br />
              and a direct path to the source.
            </p>
          </div>
          <div className="selected-work-layout">
            <div className="selected-work-stage">
              <WorkbenchSlot name="work" />
            </div>
            <div className="project-index sequence-projects">
              {projects.map((project) => (
                <ScrollProject
                  slug={project.slug}
                  number={project.number}
                  key={project.slug}
                >
                  <Link
                    className="project-cover-link"
                    href={`/work/${project.slug}`}
                    onClick={() => rememberProjectOrigin(project.slug)}
                    aria-label={`Read the ${project.name} case study`}
                  >
                    <Artwork kind={project.kind} />
                  </Link>
                  <div className="project-copy">
                    <span className="eyebrow">
                      {project.number} / {project.category}
                    </span>
                    <h3>
                      <Link
                        href={`/work/${project.slug}`}
                        onClick={() => rememberProjectOrigin(project.slug)}
                      >
                        {project.name}
                      </Link>
                    </h3>
                    <p>{project.description}</p>
                    <span className="project-stack">{project.stack}</span>
                    <div className="project-actions">
                      <Link
                        className="project-action"
                        href={`/work/${project.slug}#demo`}
                        onClick={() => rememberProjectOrigin(project.slug)}
                      >
                        {project.slug === "flights"
                          ? "View case study"
                          : "Try demo"}
                        <ArrowUpRight size={15} />
                      </Link>
                      <a
                        className="project-source"
                        href={`${github}/${project.repo}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Github size={13} />
                        View source
                        <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                  {project.slug === "pharmacy" && <InlineInventory />}
                  {project.slug === "artisan" && <ArtisanDemo compact />}
                  {project.slug === "tokenizer" && (
                    <div className="tokenizer-row-demo">
                      <TokenizerDemo compact />
                    </div>
                  )}
                </ScrollProject>
              ))}
            </div>
          </div>
        </section>
        <section className="services-section" id="services">
          <div className="wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow">02 / SERVICES</span>
                <ScrollHeading
                  first="What I can build."
                  second="Start with your workflow."
                />
              </div>
              <p>
                Describe the work you want to improve.
                <br />
                I’ll help identify a useful first scope.
              </p>
            </div>
            <div className="service-grid">
              {services.map((service) => {
                const Icon = icons[service.topic];
                return (
                  <article key={service.topic}>
                    <Icon size={24} />
                    <h3>{service.title}</h3>
                    <p>{service.deliverable}</p>
                    <Link
                      className="text-link"
                      href={`/work/${service.topic}#demo`}
                    >
                      {service.example}
                      <ArrowUpRight size={14} />
                    </Link>
                    <DiscussButton
                      className="service-ask"
                      topic={service.topic}
                    >
                      Ask about a similar project
                    </DiscussButton>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        <section className="about-section wrap" id="about">
          <div className="experience">
            <span className="eyebrow">03 / EXPERIENCE · JAN — APR 2026</span>
            <h3>
              Amarswarup
              <br />
              Foundation
            </h3>
            <strong>Project Team Member</strong>
            <p>
              I worked with a technical team on artisan profiles, developed
              QR-based profile access, analyzed supply-chain data, and
              integrated Groq and Llama 3 for storytelling.
            </p>
            <Link className="text-link" href="/work/artisan">
              Explore my contribution <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="about-copy">
            <span className="eyebrow">ABOUT</span>
            <h2>
              Hi, I’m Saikiran<span>.</span>
            </h2>
            <p>
              I’m studying B.Tech Computer Science and Engineering with a
              specialization in AI & Data Science at Ramdeobaba University,
              Nagpur. I expect to graduate in May 2028.
            </p>
            <p>
              Away from the keyboard, I enjoy photography, singing, and
              badminton.
            </p>
          </div>
        </section>
        <ScrollContact>
          <div>
            <span className="eyebrow">04 / CONTACT</span>
            <ScrollHeading
              first="What would you"
              second="like to build?"
              accent
            />
            <p>
              Tell my studio guide about your goal, or contact me directly. The
              guide can suggest relevant work and help draft a project brief.
            </p>
            <div className="actions">
              <DiscussButton>Discuss a project</DiscussButton>
              <a className="text-link" href={`mailto:${studio.email}`}>
                Email Saikiran directly <ArrowUpRight size={15} />
              </a>
            </div>
            <small>
              My guide is automated. Pricing, availability, and delivery dates
              need my confirmation.
            </small>
          </div>
          <WorkbenchSlot name="contact" />
        </ScrollContact>
      </main>
      <footer className="wrap">
        <Link className="footer-name" href="/">
          Saikiran Kotichintala<span>© 2026</span>
        </Link>
        <a href={github} target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
        <a href="#main">Back to top ↑</a>
      </footer>
    </>
  );
}
