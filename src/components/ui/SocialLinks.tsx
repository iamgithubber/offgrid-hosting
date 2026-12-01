import { SocialIcon } from "@/components/ui/SocialIcon";
import { socialLinks } from "@/data/site";
import { cn } from "@/lib/cn";

type SocialLinksProps = {
  className?: string;
  itemClassName?: string;
  iconOnly?: boolean;
  showHandles?: boolean;
  stacked?: boolean;
};

/**
 * All official profiles from one data source. Every link opens in a new tab
 * and announces that behaviour to assistive technology.
 */
export function SocialLinks({
  className,
  itemClassName,
  iconOnly = false,
  showHandles = false,
  stacked = false,
}: SocialLinksProps) {
  return (
    <ul
      className={cn(
        stacked
          ? "flex flex-col items-start"
          : "flex flex-wrap items-center gap-x-5 gap-y-1",
        iconOnly && "flex-nowrap gap-0",
        className,
      )}
    >
      {socialLinks.map((social) => (
        <li key={social.key}>
          <a
            href={social.href}
            target="_blank"
            rel="me noopener noreferrer"
            {...(iconOnly
              ? {
                  "aria-label": `${social.label} — ${social.handle} (opens in a new tab)`,
                }
              : {})}
            className={cn(
              "group inline-flex min-h-11 items-center gap-2.5 text-ash transition-colors hover:text-bone",
              iconOnly && "min-w-11 justify-center px-2",
              stacked && "py-0.5",
              itemClassName,
            )}
          >
            <SocialIcon
              name={social.key}
              size={16}
              className="shrink-0 transition-colors group-hover:text-violet-light"
            />
            {iconOnly ? null : (
              <>
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="label">{social.label}</span>
                  {showHandles ? (
                    <span className="font-mono text-xs tracking-[0.04em] text-ash normal-case">
                      {social.handle}
                    </span>
                  ) : null}
                </span>
                <span
                  className="label text-ash/60 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  ↗
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
