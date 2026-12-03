import BrandIcon from "@/components/BrandIcon";
import { skillGroups } from "@/data/skills";

/**
 * Technical skills, one row per group (label + chips). Each chip shows its icon and name, so
 * nothing depends on hover (phones); hovering turns the icon its brand colour.
 */
export default function TechStack() {
  return (
    <dl className="mt-6 divide-y divide-foreground/10 border-y border-foreground/10">
      {skillGroups.map((group) => (
        <div
          data-reveal-item
          key={group.label}
          className="grid gap-3 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-start sm:gap-6"
        >
          <dt className="text-sm text-foreground/60 sm:pt-2.5">{group.label}</dt>
          <dd>
            <ul className="flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <li
                  key={skill.name}
                  className="group inline-flex min-h-10 items-center gap-2 rounded-lg border border-foreground/15 py-1.5 pl-2.5 pr-3 text-sm font-medium text-foreground/75 transition-colors duration-200 hover:border-foreground/40 hover:bg-foreground/5 hover:text-foreground"
                >
                  {skill.icon && <BrandIcon icon={skill.icon} size="size-4.5" />}
                  <span>{skill.name}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
