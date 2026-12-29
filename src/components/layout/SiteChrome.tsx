"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Marketing-site chrome wrapper.
 *
 * Public pages get the full shell (skip link, navbar, footer, intro, grain).
 * The /gate operator console renders bare inside <main> — no marketing nav,
 * no cinematic intro — so staff land straight on the scanner UI.
 */
export function SiteChrome({
  nav,
  footer,
  intro,
  children,
}: {
  nav: ReactNode;
  footer: ReactNode;
  intro: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isGate = pathname === "/gate" || (pathname?.startsWith("/gate/") ?? false);

  if (isGate) {
    return (
      <main id="main" className="min-h-svh">
        {children}
      </main>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {nav}
      <main id="main">{children}</main>
      {footer}
      {intro}
      <div className="grain" aria-hidden="true" />
    </>
  );
}
