import type { Accomplishment } from "@/types";

// Newest first. Entries with `award: true` are shown as cards (one card per entry, matching the
// two award lines on the resume); the rest are listed under their group label.
export const accomplishments: Accomplishment[] = [
  {
    event: ["Best Technical System", "Most Innovative System"],
    group: "Capstone Awards: Prime Depot",
    year: "2026",
    award: true,
  },
  {
    event: ["2nd Place Best UI Design", "2nd Place Best User Experience"],
    group: "Capstone Awards: Prime Depot",
    year: "2026",
    award: true,
  },
  { event: "STI College Hackathon", group: "Local Level Competitor", year: "2024" },
];
