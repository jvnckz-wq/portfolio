import type { CaseStudy } from "@/types";

// Case study pages (src/app/projects/[slug]). Title, summary, tech, awards and links come from
// projects.ts. The "built" points match the resume bullets in experience.ts; keep them in sync.
// Problem and objectives come from the capstone paper ("PrimeDepot - Final"); the owner's name
// is left out on purpose. Screenshots are the live system's real pages, filled with one consistent
// set of sample data (12 employees, "today" = Sat, Nov 14, 2026) so every screen adds up: the
// dashboard's totals match the DTR, payroll, deliveries and loans screens. No real employee data.
export const caseStudies: CaseStudy[] = [
  {
    slug: "prime-depot",
    project: "prime-depot-payroll",
    problem: [
      "Prime Depot is a hardware and construction supply store in Mabini, Batangas with 50 employees and 13 delivery trucks. Its fingerprint scanner only recorded time-in and time-out. Every cutoff, the Operations Head exported those logs to Excel and worked out who came in late, how much overtime each person had, and then every salary from those numbers, all by hand.",
      "Pay isn't the same for everyone. Office staff are paid every 15th and 30th with SSS, PhilHealth and Pag-IBIG deductions. Drivers and helpers are paid daily and earn extra for every item they deliver, at different rates. On top of that, each new payroll file overwrote the last one, so there was no record to look back on, like when computing the 13th-month pay.",
    ],
    goals: {
      intro:
        "The system does all of this automatically. A biometric fingerprint device sends each scan to the system in real time, and payroll is computed from those logs. The study had three objectives:",
      items: [
        "Compute tardiness per minute from the biometric attendance, every cutoff.",
        "Keep every finalized payroll in an archive for future reference.",
        "Track and compute piece-rate pay, overtime and bonuses automatically.",
      ],
    },
    built: [
      {
        title: "Payroll rules",
        text: "Computes SSS, PhilHealth, Pag-IBIG and withholding tax deductions, piece-rate delivery pay, loans, and 13th-month pay.",
      },
      {
        title: "Biometric attendance",
        text: "A Node.js sync agent (node-zklib) reads the fingerprint device and sends live attendance logs to the system's API.",
      },
      {
        title: "Security",
        text: "Two-factor authentication (TOTP with backup codes), server-side role-based access control, rate limiting, and audit logging.",
      },
      {
        title: "Two interfaces",
        text: "An admin dashboard for the Operations Head and a mobile-first delivery logging view for warehouse checkers.",
      },
      {
        title: "Testing and deployment",
        text: "30+ automated test scripts for payroll, deductions, loans, and login, a GitHub Actions CI pipeline, and deployment on Vercel.",
      },
    ],
    screens: [
      {
        src: "/projects/prime-depot/screens/dashboard.jpg",
        alt: "Dashboard on Saturday, November 14, 2026: 12 employees, net pay this cutoff, 5 deliveries logged, active loans, the November 1–15 payroll snapshot and today's attendance with 10 present, 3 late and 2 not yet in",
        caption: "Dashboard: the cutoff's net pay, deliveries, active loans, a payroll snapshot and today's attendance at a glance.",
        width: 1600,
        height: 1000,
        size: "half",
      },
      {
        src: "/projects/prime-depot/screens/dtr.jpg",
        alt: "Employee DTR for November 1–15, 2026: days present, days late, late minutes, overtime, absences and leave for each employee",
        caption: "Employee DTR: days present, late minutes, overtime and absences for each cutoff, pulled from the biometric device.",
        width: 1600,
        height: 1000,
        size: "half",
      },
      {
        src: "/projects/prime-depot/screens/staff.jpg",
        alt: "Staff Payroll for November 1–15, 2026: total gross and net pay, and each office employee's days, gross, overtime, deductions and net pay",
        caption: "Staff Payroll: gross pay, overtime, deductions and net pay for the cutoff.",
        width: 1600,
        height: 1000,
        size: "half",
      },
      {
        src: "/projects/prime-depot/screens/crew.jpg",
        alt: "Crew Payroll for November 14, 2026: each checker, driver and helper's trips, gross pay, deductions and net pay for the day",
        caption: "Crew Payroll: daily pay for drivers and helpers, computed from their trips and the items they delivered.",
        width: 1600,
        height: 1000,
        size: "half",
      },
      {
        src: "/projects/prime-depot/screens/deliveries.jpg",
        alt: "Deliveries for November 14, 2026: each trip's truck, driver, helpers, customer, address and the checker who logged it, with one voided entry",
        caption: "Delivery logs: checkers record each truck's trip, and the crew's piece-rate pay is computed from them.",
        width: 1600,
        height: 1000,
        size: "half",
      },
      {
        src: "/projects/prime-depot/screens/loans.jpg",
        alt: "Loans page: outstanding balance, amount to deduct next cutoff, and each employee's loan with its installment and remaining balance",
        caption: "Loans: installments are deducted per cutoff for staff and per day for crew.",
        width: 1600,
        height: 1000,
        size: "half",
      },
    ],
    video: {
      src: "/projects/prime-depot/promo-v2.mp4",
      poster: "/projects/prime-depot/promo-poster.jpg",
      caption: "A one-minute promo video of the system.",
    },
  },
];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
