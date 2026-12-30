import { useEffect, useRef, useState } from 'react';
import { BRAND_CONTENT } from '../content/brand';
import { MagneticLink } from './motion/MagneticButton';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Navbar({ soundEnabled, onToggleSound }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);

      const delta = y - lastYRef.current;
      if (y <= 80) {
        setHidden(false);
      } else if (delta > 8 && !mobileOpen) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastYRef.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 motion-medium transition-transform focus-within:translate-y-0 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div
        className={`motion-medium transition-colors ${
          scrolled || mobileOpen
            ? 'border-b border-[#E9C79A]/15 bg-black/85 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-black/90 via-black/45 to-transparent'
        }`}
      >
        <div className="spark-container flex h-18 items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-semibold tracking-[0.16em] text-[#F6EBDD] motion-fast transition-opacity hover:opacity-80 active:opacity-60"
          >
            {BRAND_CONTENT.brandName}
          </a>

          {/* Right Group: Navigation + Actions (keeps central cup silhouette clear) */}
          <div className="flex items-center gap-6 lg:gap-8">
            <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
              {BRAND_CONTENT.nav.links.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium tracking-[0.06em] text-[#E9C79A] motion-fast transition-colors hover:text-[#F6EBDD] active:text-[#F6EBDD]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={
                  soundEnabled ? BRAND_CONTENT.nav.soundLabelOn : BRAND_CONTENT.nav.soundLabelOff
                }
                className="hidden h-9 items-center gap-2 rounded-full border border-[#E9C79A]/25 px-3 text-xs font-medium tracking-[0.08em] text-[#E9C79A] motion-fast transition-colors hover:border-[#E9C79A]/60 hover:text-[#F6EBDD] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    soundEnabled ? 'bg-[#E9C79A]' : 'bg-[#E9C79A]/35'
                  }`}
                />
                <span>
                  {soundEnabled ? BRAND_CONTENT.nav.soundLabelOn : BRAND_CONTENT.nav.soundLabelOff}
                </span>
              </button>

              <MagneticLink
                href={BRAND_CONTENT.nav.ctaHref}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#C8832F] px-5 text-sm font-semibold tracking-[0.04em] text-black hover:bg-[#D9943E] active:scale-[0.97]"
              >
                {BRAND_CONTENT.nav.ctaLabel}
              </MagneticLink>

              <button
                type="button"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => {
                  setMobileOpen((prev) => !prev);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E9C79A]/25 text-[#F6EBDD] motion-fast transition-colors hover:border-[#E9C79A]/60 active:scale-[0.96] md:hidden"
              >
                <span className="sr-only">Menu</span>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  {mobileOpen ? (
                    <path
                      d="M4 4L14 14M14 4L4 14"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M2.5 5.5H15.5M2.5 12.5H15.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div
          id="mobile-nav-drawer"
          hidden={!mobileOpen}
          className="border-t border-[#E9C79A]/15 bg-black/95 px-4 py-6 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-4">
            {BRAND_CONTENT.nav.links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  setMobileOpen(false);
                }}
                className="py-2 font-display text-2xl text-[#F6EBDD] motion-fast transition-colors hover:text-[#E9C79A]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="mt-2 inline-flex h-10 w-fit items-center gap-2 rounded-full border border-[#E9C79A]/30 px-4 text-xs font-medium uppercase tracking-[0.12em] text-[#E9C79A]"
            >
              <span>
                {soundEnabled ? BRAND_CONTENT.nav.soundLabelOn : BRAND_CONTENT.nav.soundLabelOff}
              </span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
