import { BRAND_CONTENT } from '../content/brand';

export function Footer() {
  return (
    <footer className="border-t border-[#E9C79A]/15 bg-black pt-16 pb-8">
      <div className="spark-container flex flex-col gap-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            {BRAND_CONTENT.nav.links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#E9C79A] motion-fast transition-colors hover:text-[#F6EBDD]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              className="text-sm font-medium text-[#E9C79A] motion-fast transition-colors hover:text-[#F6EBDD]"
            >
              Contact
            </a>
          </nav>

          <p className="text-xs text-[#E9C79A]/70">{BRAND_CONTENT.footer.copyright}</p>
        </div>

        {/* Monumental Wordmark */}
        <div className="overflow-hidden border-t border-[#E9C79A]/10 pt-6">
          <p
            aria-label={BRAND_CONTENT.footer.wordmark}
            className="select-none text-center font-display font-semibold tracking-[-0.04em] text-[#E9C79A]"
            style={{
              fontSize: 'clamp(4.25rem, 20.5vw, 17.5rem)',
              lineHeight: 0.86,
              maxWidth: 'none',
            }}
          >
            {BRAND_CONTENT.footer.wordmark}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
