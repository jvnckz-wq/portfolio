import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AmbientBackdrop from "@/components/AmbientBackdrop";
import BlurText from "@/components/BlurText";
import BrandIcon from "@/components/BrandIcon";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ScrollProgress from "@/components/ScrollProgress";
import Sparks from "@/components/Sparks";
import SubpageHeader from "@/components/SubpageHeader";
import TechIcons from "@/components/TechIcons";
import ZoomImage from "@/components/ZoomImage";
import { caseStudies, getCaseStudy } from "@/data/caseStudies";
import { medalIcon } from "@/data/icons";
import { projects } from "@/data/projects";

type Props = { params: Promise<{ slug: string }> };

// Every case study is prerendered (generateStaticParams), so a short wait on navigation is fine.
// Opting out keeps a real 404 for unknown slugs instead of streaming one inside <Suspense>.
export const instant = false;

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

function load(slug: string) {
  const study = getCaseStudy(slug);
  const project = study && projects.find((p) => p.slug === study.project);
  return study && project ? { study, project } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = load((await params).slug);
  if (!data) return {};
  const title = `${data.project.title.split(":")[0]} case study`;
  return {
    title,
    description: data.project.summary,
    openGraph: { title, description: data.project.summary, type: "article" },
  };
}

const h2 = "mt-14 text-xl font-bold tracking-tight sm:text-2xl";

export default async function CaseStudyPage({ params }: Props) {
  const data = load((await params).slug);
  if (!data) notFound();
  const { study, project } = data;


  return (
    // Same background as the home page: click sparks, scroll bar, drifting dots and cursor glow.
    <Sparks className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <SubpageHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-20 sm:pt-12">
        <AmbientBackdrop>
          <Reveal>
            <article id="top" aria-labelledby="case-title">
              {project.label && (
                <p
                  data-reveal-item
                  className="inline-block rounded-full border border-foreground bg-foreground px-3 py-1 font-mono text-xs tracking-wider text-background uppercase"
                >
                  {project.label}
                </p>
              )}
              <h1 id="case-title" className="mt-5 text-3xl font-bold tracking-tight text-balance sm:text-5xl">
                <BlurText text={project.title} trigger="load" delay={60} />
              </h1>
              <p data-reveal-item className="mt-4 text-lg text-foreground/70 sm:text-xl">
                {project.summary}
              </p>

              <h2 data-reveal-item className={h2}>
                The problem
              </h2>
              {study.problem.map((para) => (
                <p key={para} data-reveal-item className="mt-3 text-lg text-foreground/80">
                  {para}
                </p>
              ))}

              {study.goals && (
                <>
                  <h2 data-reveal-item className={h2}>
                    The goal
                  </h2>
                  <p data-reveal-item className="mt-3 text-lg text-foreground/80">
                    {study.goals.intro}
                  </p>
                  <ol className="mt-4 space-y-3">
                    {study.goals.items.map((g, i) => (
                      <li data-reveal-item key={g} className="flex gap-4">
                        <span className="font-mono text-sm leading-7 text-foreground/50">0{i + 1}</span>
                        <span className="text-foreground/80">{g}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              <h2 data-reveal-item className={h2}>
                What I built
              </h2>
              <ul className="mt-4 divide-y divide-foreground/10 border-y border-foreground/10">
                {study.built.map((b) => (
                  <li data-reveal-item key={b.title} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <p className="font-semibold">{b.title}</p>
                    <p className="text-foreground/80">{b.text}</p>
                  </li>
                ))}
              </ul>

              <h2 data-reveal-item className={h2}>
                Screens
              </h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                {study.screens.map((s) => (
                  <figure
                    data-reveal-item
                    key={s.src}
                    className={s.size === "full" ? "sm:col-span-2" : s.size === "slip" ? "sm:col-span-2 mx-auto w-full max-w-sm" : ""}
                  >
                    <ZoomImage
                      src={s.src}
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      sizes={
                        s.size === "half"
                          ? "(min-width: 640px) 380px, 100vw"
                          : s.size === "slip"
                            ? "384px"
                            : "(min-width: 768px) 768px, 100vw"
                      }
                    />
                    <figcaption className="mt-2 text-sm text-foreground/60">{s.caption}</figcaption>
                  </figure>
                ))}
              </div>

              {study.video && (
                <>
                  <h2 data-reveal-item className={h2}>
                    Video
                  </h2>
                  <p data-reveal-item className="mt-2 text-foreground/70">
                    {study.video.caption}
                  </p>
                  <video
                    data-reveal-item
                    controls
                    preload="none"
                    playsInline
                    poster={study.video.poster}
                    className="mt-4 aspect-video w-full rounded-xl border border-foreground/15 bg-black"
                  >
                    <source src={study.video.src} type="video/mp4" />
                    Your browser can&apos;t play this video.
                  </video>
                </>
              )}

              <h2 data-reveal-item className={h2}>
                Tech
              </h2>
              <div data-reveal-item className="mt-4">
                <TechIcons tech={project.tech} />
              </div>

              {project.awards && (
                <>
                  <h2 data-reveal-item className={h2}>
                    Recognition
                  </h2>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.awards.map((a) => (
                      <li
                        data-reveal-item
                        key={a}
                        className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-3 py-1.5 text-sm"
                      >
                        <BrandIcon icon={medalIcon} size="size-4" />
                        {a}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {study.quote && (
                <>
                  <h2 data-reveal-item className={h2}>
                    What people said
                  </h2>
                  <blockquote data-reveal-item className="mt-4 border-l-2 border-foreground pl-5">
                    <p className="text-xl">&ldquo;{study.quote.text}&rdquo;</p>
                    <footer className="mt-2 text-sm text-foreground/60">
                      {study.quote.name} &middot; {study.quote.role}
                    </footer>
                  </blockquote>
                </>
              )}

              {study.learned && (
                <>
                  <h2 data-reveal-item className={h2}>
                    What I learned
                  </h2>
                  <p data-reveal-item className="mt-3 text-lg text-foreground/80">
                    {study.learned}
                  </p>
                </>
              )}

              <div data-reveal-item className="mt-14 flex flex-wrap gap-3 font-medium">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-foreground px-6 py-3 text-background hover:opacity-80"
                  >
                    Visit live site ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                <Link href="/#projects" className="rounded-full border border-foreground/30 px-6 py-3 hover:border-foreground">
                  Back to projects
                </Link>
              </div>
            </article>
          </Reveal>
        </AmbientBackdrop>
      </main>
      <Footer />
    </Sparks>
  );
}
