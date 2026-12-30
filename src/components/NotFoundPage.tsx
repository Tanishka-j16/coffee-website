import { BRAND_CONTENT } from '../content/brand';
import { MagneticLink } from './motion/MagneticButton';

export function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-[#F6EBDD]"
    >
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#E9C79A]">
        {BRAND_CONTENT.brandName} · {BRAND_CONTENT.notFound.code}
      </p>
      <h1
        className="font-display font-normal text-[#F6EBDD]"
        style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
      >
        {BRAND_CONTENT.notFound.title}
      </h1>
      <p className="mt-4 max-w-md text-[#E9C79A]/85">{BRAND_CONTENT.notFound.body}</p>
      <MagneticLink
        href="/"
        className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-[#C8832F] px-7 text-sm font-semibold text-black hover:bg-[#D9943E] active:scale-[0.97]"
      >
        {BRAND_CONTENT.notFound.ctaLabel}
      </MagneticLink>
    </main>
  );
}
