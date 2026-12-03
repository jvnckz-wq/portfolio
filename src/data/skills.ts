import {
  siCss,
  siGit,
  siGithub,
  siGithubactions,
  siHtml5,
  siJavascript,
  siNeon,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siTailwindcss,
  siTypescript,
  siVercel,
} from "simple-icons";
import { figmaIcon, fromSimpleIcon, restApiIcon, vscodeIcon } from "@/data/icons";
import type { Skill, SkillGroup } from "@/types";

// Shown under "Technical Skills" in About, one row per group (groups follow Technical
// Proficiencies on the resume: portfolio/Resources/Resume source.html).
// Most icons come from `simple-icons` (wrap with fromSimpleIcon); custom ones live in src/data/icons.ts.
export const skillGroups: SkillGroup[] = [
  {
    label: "Languages",
    skills: [
      { name: "HTML", icon: fromSimpleIcon(siHtml5) },
      { name: "CSS", icon: fromSimpleIcon(siCss) },
      { name: "JavaScript", icon: fromSimpleIcon(siJavascript) },
      { name: "TypeScript", icon: fromSimpleIcon(siTypescript) },
    ],
  },
  {
    label: "Frameworks and Libraries",
    skills: [
      { name: "React", icon: fromSimpleIcon(siReact) },
      { name: "Next.js", icon: fromSimpleIcon(siNextdotjs) },
      { name: "Tailwind CSS", icon: fromSimpleIcon(siTailwindcss) },
    ],
  },
  {
    label: "Backend and Database",
    skills: [
      { name: "Node.js", icon: fromSimpleIcon(siNodedotjs) },
      { name: "RESTful APIs", icon: restApiIcon },
      { name: "Prisma ORM", icon: fromSimpleIcon(siPrisma) },
      { name: "PostgreSQL", icon: fromSimpleIcon(siPostgresql) },
    ],
  },
  {
    label: "Tools",
    skills: [
      { name: "Git", icon: fromSimpleIcon(siGit) },
      { name: "GitHub", icon: fromSimpleIcon(siGithub) },
      { name: "GitHub Actions", icon: fromSimpleIcon(siGithubactions) },
      { name: "Vercel", icon: fromSimpleIcon(siVercel) },
      { name: "VS Code", icon: vscodeIcon },
      { name: "Figma", icon: figmaIcon },
    ],
  },
];

/** Every skill in one list (tech marquee, chatbot, project icon lookup). */
export const skills: Skill[] = skillGroups.flatMap((g) => g.skills);

// Tech that projects used but that I don't list as my own skills; kept only so project cards show icons.
const projectOnlyTech: Skill[] = [
  { name: "Neon", icon: fromSimpleIcon(siNeon) },
];

/**
 * Icon for a tech name used in a project, looked up in the lists above.
 * A note in brackets is ignored for the lookup, so "PostgreSQL (Neon)" uses the PostgreSQL icon.
 */
export function techIcon(name: string) {
  const base = name.replace(/\s*\(.*\)$/, "");
  return [...skills, ...projectOnlyTech].find((s) => s.name === base)?.icon;
}
