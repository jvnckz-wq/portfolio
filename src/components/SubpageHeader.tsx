import Link from "next/link";
import ScrollHeader from "@/components/ScrollHeader";
import ThemeToggle from "@/components/ThemeToggle";
import { site } from "@/data/site";

/** Header for pages other than the home page: name back home, a link back to Projects, theme toggle. */
export default function SubpageHeader() {
  return (
    <ScrollHeader>
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:py-4">
        <Link href="/" className="shrink-0 font-semibold tracking-tight">
          <span className="sm:hidden">{site.shortName}</span>
          <span className="hidden sm:inline">{site.name}</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <Link
            href="/#projects"
            className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-medium text-foreground/70 hover:text-foreground sm:text-base"
          >
            <span aria-hidden className="mr-1.5">&larr;</span>
            All projects
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </ScrollHeader>
  );
}
