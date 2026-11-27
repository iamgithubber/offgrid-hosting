import { BrandMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh items-center justify-center overflow-hidden px-[var(--page-x)] pt-[var(--nav-h)]">
      <div className="cta-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative flex flex-col items-center text-center">
        <BrandMark className="h-20 w-auto" sizes="160px" />
        <p className="label mt-8 text-ash">404 / Off the grid</p>
        <h1 className="display mt-5 text-[clamp(2.5rem,8vw,6rem)] text-bone">
          Nothing here<span className="text-violet">.</span>
        </h1>
        <p className="mt-4 max-w-sm text-ash">
          This frequency doesn&apos;t exist — or it moved. The night is still where you
          left it.
        </p>
        <div className="mt-8">
          <ButtonLink href="/">Return to frequency</ButtonLink>
        </div>
      </div>
    </section>
  );
}
