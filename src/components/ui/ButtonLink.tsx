import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "quiet";
  className?: string;
  ariaLabel?: string;
};

const styles = {
  solid: "bg-bone text-void hover:bg-violet hover:text-bone",
  outline: "border border-line-strong text-bone hover:border-violet hover:bg-violet-glow",
  quiet: "px-0 text-ash hover:text-bone",
} as const;

export function ButtonLink({
  href,
  children,
  variant = "solid",
  className,
  ariaLabel,
}: ButtonLinkProps) {
  const classes = cn(
    "group inline-flex min-h-12 items-center justify-center gap-3 font-mono text-label tracking-[0.18em] uppercase",
    variant !== "quiet" && "px-6 py-3",
    "transition-colors duration-300",
    styles[variant],
    className,
  );

  const content = (
    <>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:translate-x-1"
      >
        →
      </span>
    </>
  );

  if (href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={classes}
        aria-label={ariaLabel}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}
