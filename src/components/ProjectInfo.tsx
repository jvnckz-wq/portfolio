import Link from "next/link";
import AwardMedals from "@/components/AwardMedals";
import TechIcons from "@/components/TechIcons";
import type { Project } from "@/types";

const solid = "group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-background hover:opacity-80";
const ghost = "rounded-full border border-foreground/30 px-5 py-2.5 hover:border-foreground";

/** Title, text, awards, tech and links of one project (centred under the screenshots). */
export default function ProjectInfo({ project }: { project: Project }) {
  // With a case study, that is the main button and "Live site" becomes the outlined one.
  const liveClass = project.caseStudy ? ghost : solid;
  return (
    <div className="flex flex-col items-center gap-4">
      {project.label && (
        // Featured project = filled tag; the others = outlined.
        <p
          className={`rounded-full border px-3 py-1 font-mono text-xs tracking-wider uppercase ${
            project.featured ? "border-foreground bg-foreground text-background" : "border-foreground/25 text-foreground/70"
          }`}
        >
          {project.label}
        </p>
      )}
      <h3 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{project.title}</h3>
      <p className="text-lg text-foreground/80">{project.summary}</p>
      {/* With a case study, the longer text and the awards live on that page instead. */}
      {!project.caseStudy && <p className="text-foreground/70">{project.description}</p>}
      {!project.caseStudy && project.awards && <AwardMedals awards={project.awards} />}
      <TechIcons tech={project.tech} />
      <div className="mt-2 flex flex-wrap justify-center gap-3 font-medium">
        {project.caseStudy && (
          <Link href={project.caseStudy} className={solid}>
            Read case study<span className="sr-only"> for {project.title}</span>
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
          </Link>
        )}
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={liveClass}>
            Live site<span className="sr-only"> for {project.title} (opens in a new tab)</span>
            {!project.caseStudy && (
              <span aria-hidden className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
            )}
          </a>
        )}
        {project.repoUrl && (
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={ghost}>
            Source code<span className="sr-only"> for {project.title} (opens in a new tab)</span>
          </a>
        )}
      </div>
    </div>
  );
}
