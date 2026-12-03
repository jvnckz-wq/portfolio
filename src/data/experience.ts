import type { Experience } from "@/types";

export const experience: Experience[] = [
  {
    role: "Lead Developer",
    company: "Prime Depot Capstone Project, STI College Batangas",
    period: "June 2026 – Present",
    // Same bullets as the resume (portfolio/Resources/Resume source.html); keep them in sync.
    highlights: [
      "Developed a payroll and attendance web application using Next.js, React, Tailwind CSS, Prisma ORM, and PostgreSQL, computing SSS, PhilHealth, Pag-IBIG, and withholding tax deductions, piece-rate delivery pay, loans, and 13th-month pay.",
      "Integrated a biometric fingerprint device through a Node.js sync agent (node-zklib) that sends live attendance logs to the system's API.",
      "Implemented two-factor authentication (TOTP with backup codes), server-side role-based access control, rate limiting, and audit logging.",
      "Designed role-based interfaces: an admin dashboard for the Operations Head and a mobile-first delivery logging view for warehouse checkers.",
      "Added 30+ automated test scripts for payroll, deductions, loans, and login, set up a GitHub Actions CI pipeline, and deployed the system on Vercel.",
    ],
  },
];
