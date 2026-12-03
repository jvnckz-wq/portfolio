export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  tech: string[];
  liveUrl?: string;
  repoUrl?: string;
  /** Optional project image shown at the top of its card. Alt text is required. */
  image?: { src: string; alt: string };
  /** Awards shown as medal icons; the name appears on hover/focus. */
  awards?: string[];
  /** Marks the main project. The carousel starts on the first project in the list. */
  featured?: boolean;
  /** Small tag above the title, e.g. "Featured · Capstone" or "Personal project". */
  label?: string;
  /** Path of the project's case study page, shown as a "Read case study" button. */
  caseStudy?: string;
};

/** A long-form page about one project (src/app/projects/[slug]). Facts only; no invented numbers. */
export type CaseStudy = {
  /** The page address: /projects/<slug>. */
  slug: string;
  /** Slug of the project in projects.ts; title, summary, tech, awards and links come from there. */
  project: string;
  /** One string per paragraph. */
  problem: string[];
  /** The study's objectives, with a sentence that leads into them. */
  goals?: { intro: string; items: string[] };
  /** What was built, as short labelled points. */
  built: { title: string; text: string }[];
  /** "full" spans the width, "half" sits two in a row, "slip" is a narrow tall image (a payslip). */
  screens: { src: string; alt: string; caption: string; width: number; height: number; size: "full" | "half" | "slip" }[];
  video?: { src: string; poster: string; caption: string };
  /** Only real quotes; the section is hidden without one. */
  quote?: { text: string; name: string; role: string };
  learned?: string;
};

export type SkillIcon = {
  viewBox: string;
  /** Outline icon (stroked) instead of a filled one. */
  stroke?: boolean;
  /** Each shape can carry its own brand colour, shown on hover. */
  paths: { d: string; color?: string; evenOdd?: boolean }[];
};

export type Skill = {
  name: string;
  icon?: SkillIcon;
  /** Short text shown in the tile when there is no icon. */
  short?: string;
};

/** A labelled group of skills (e.g. "Languages"), matching Technical Proficiencies on the resume. */
export type SkillGroup = {
  label: string;
  skills: Skill[];
};

export type Education = {
  degree: string;
  school: string;
  /** e.g. "Expected Graduation: June 2027". */
  period: string;
};

export type Experience = {
  role: string;
  company: string;
  period: string;
  highlights: string[];
};

export type Accomplishment = {
  /** One name, or several shown on separate lines in one award card. */
  event: string | string[];
  /** Label the entry is listed under, e.g. "Local Level Competitor". */
  group: string;
  year: string;
  /** Shown as a highlighted card with a medal instead of a list row. */
  award?: boolean;
};

export type Certification = {
  name: string;
  year: string;
  /** Makes the name a link (opens in a new tab). */
  url?: string;
  /** Badge image from public/, shown before the name. */
  badge?: { src: string; alt: string };
};

export type SiteConfig = {
  name: string;
  /** Short name used in the footer. */
  shortName: string;
  title: string;
  /** Fixed start of the intro tagline. */
  taglineLead: string;
  /** Words that rotate at the end of the tagline (the first one is shown without JavaScript). */
  taglineWords: string[];
  /** Image revealed when hovering the profile photo, and shown in full when it is clicked (flipped). */
  hoverPhoto?: { src: string; alt: string };
  bio: string;
  /** Profile photo shown beside the name. Without it, initials are shown. */
  photo?: { src: string; alt: string };
  description: string;
  email: string;
  /** PDFs in public/ linked from the Contact section (open in a new tab). */
  documents: { label: string; href: string }[];
  /** "Outside of IDE" block at the end of About: one or two sentences and plain chips. */
  outsideIde?: { text: string; items: string[] };
};

export type Social = {
  label: string;
  href: string;
  icon: SkillIcon;
};

export type NavLink = {
  label: string;
  href: string;
};
