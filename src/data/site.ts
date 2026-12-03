import type { NavLink, SiteConfig } from "@/types";

export const site: SiteConfig = {
  name: "John Vincent Amar",
  shortName: "Vincent",
  title: "John Vincent Amar | Portfolio",
  // Intro tagline: the lead stays put and the last words rotate. No fixed job title; the words are
  // the three areas from the resume's Career Objective (QA = its "system testing").
  taglineLead: "Aspiring IT professional focused on",
  taglineWords: ["web development", "UI/UX design", "quality assurance"],
  // New file name when the photo changes: Next's image cache keys on the URL.
  photo: { src: "/profile-photo.png", alt: "Portrait of John Vincent Amar" },
  // Revealed through a spotlight when hovering the photo, and shown in full when it is clicked.
  hoverPhoto: { src: "/hover.jpg", alt: "My favourite anime character" },
  // About me only: no work/OJT talk, no specific projects, no tech stack names, no hobbies.
  bio: "I'm John Vincent, a fourth-year Information Technology student at STI College Batangas. I build web applications on both the frontend and the backend, with a focus on responsive, accessible interfaces and on testing that each feature works as intended.",
  description: "BSIT student at STI College Batangas focused on web development, UI/UX design, and quality assurance.",
  email: "amarjohnvincent77@gmail.com",
  // From my own words (2026-12-03). Plain chips, no emoji; games are one chip on purpose.
  outsideIde: {
    text: "When I'm not coding, I'm usually playing online games, solving a Rubik's cube, playing chess, or watching anime. I also like working on side projects.",
    items: ["Online games", "Rubik's Cube", "Chess", "Anime", "Side projects"],
  },
  documents: [
    { label: "Resume", href: "/resume.pdf" },
  ],
  // Social links (with icons) are in src/data/socials.ts.
};

export const navLinks: NavLink[] = [
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];
