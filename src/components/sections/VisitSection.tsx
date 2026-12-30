import { useState } from 'react';
import { BRAND_CONTENT } from '../../content/brand';
import { MagneticButton, MagneticLink } from '../motion/MagneticButton';
import { RevealHeadline } from '../motion/RevealHeadline';
import type { SelectedDrinkOrder } from './MenuSection';

interface VisitSectionProps {
  selectedDrink: SelectedDrinkOrder | null;
}

export function VisitSection({ selectedDrink }: VisitSectionProps) {
  const [pickupConfirmed, setPickupConfirmed] = useState(false);

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="border-t border-[#E9C79A]/15 bg-black py-24 lg:py-32"
    >
      <div className="spark-container">
        <div className="spark-grid items-stretch gap-y-12">
          {/* Left Column: Hours & Order CTA */}
          <div className="col-span-4 flex flex-col justify-between gap-8 md:col-span-5">
            <div className="flex flex-col gap-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
                {BRAND_CONTENT.visit.eyebrow}
              </p>
              <RevealHeadline
                id="visit-heading"
                text={BRAND_CONTENT.visit.heading}
                className="font-display font-normal text-[#F6EBDD]"
                style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
              />
              <p className="text-[#E9C79A]/90">{BRAND_CONTENT.visit.address}</p>

              <dl className="mt-2 divide-y divide-[#E9C79A]/15 border-y border-[#E9C79A]/15">
                {BRAND_CONTENT.visit.hours.map((row) => (
                  <div key={row.days} className="flex items-center justify-between gap-4 py-4">
                    <dt className="text-sm font-medium text-[#F6EBDD]">{row.days}</dt>
                    <dd className="text-sm tabular-nums text-[#E9C79A]">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-4">
              {selectedDrink && (
                <div className="rounded-xl border border-[#E9C79A]/25 bg-[#3A1F0E]/30 px-4 py-3 text-sm text-[#F6EBDD]">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#E9C79A]">
                    Ready in queue:{' '}
                  </span>
                  <strong>
                    {selectedDrink.drinkName} ({selectedDrink.sizeLabel} · {selectedDrink.volume})
                  </strong>{' '}
                  — {selectedDrink.priceText}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton
                  type="button"
                  onClick={() => {
                    setPickupConfirmed((prev) => !prev);
                  }}
                  aria-expanded={pickupConfirmed}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#C8832F] px-7 text-sm font-semibold tracking-[0.04em] text-black hover:bg-[#D9943E] active:scale-[0.97]"
                >
                  {pickupConfirmed ? 'Pickup Ticket Ready' : BRAND_CONTENT.visit.ctaLabel}
                </MagneticButton>
                <MagneticLink
                  href="#contact"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#E9C79A]/30 px-6 text-sm font-medium text-[#E9C79A] hover:border-[#E9C79A] hover:text-[#F6EBDD] active:scale-[0.97]"
                >
                  Ask the Bar
                </MagneticLink>
              </div>

              {pickupConfirmed && (
                <p
                  role="status"
                  className="rounded-xl border border-[#E9C79A]/20 bg-[#080503] p-4 text-sm text-[#E9C79A]"
                >
                  [PLACEHOLDER PICKUP FLOW] Order{' '}
                  {selectedDrink
                    ? `for ${selectedDrink.drinkName} (${selectedDrink.sizeLabel})`
                    : 'ready for counter pickup'}{' '}
                  would connect to your POS/ordering provider here.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Architectural Map Placeholder */}
          <div className="col-span-4 md:col-span-7">
            <div className="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl border border-[#E9C79A]/15 bg-[#080503] p-6 lg:min-h-[440px]">
              {/* Subtle architectural street grid SVG */}
              <svg
                viewBox="0 0 800 500"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <g stroke="#E9C79A" strokeOpacity="0.16" strokeWidth="1" fill="none">
                  <path d="M0 90 H800 M0 190 H800 M0 300 H800 M0 410 H800" />
                  <path d="M120 0 V500 M270 0 V500 M440 0 V500 M620 0 V500" />
                  <path d="M40 500 L520 0" strokeOpacity="0.24" strokeWidth="1.5" />
                  <path d="M220 500 L760 120" strokeOpacity="0.18" />
                </g>
                <g transform="translate(440 240)">
                  <circle
                    r="34"
                    fill="#3A1F0E"
                    fillOpacity="0.65"
                    stroke="#E9C79A"
                    strokeOpacity="0.5"
                  />
                  <circle r="8" fill="#F6EBDD" />
                </g>
              </svg>

              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full border border-[#E9C79A]/25 bg-black/80 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#E9C79A]">
                  {BRAND_CONTENT.brandName} Flagship
                </span>
                <span className="text-xs tabular-nums tracking-[0.16em] text-[#E9C79A]/70">
                  [LAT / LNG PLACEHOLDER]
                </span>
              </div>

              <div className="relative z-10 mt-auto rounded-2xl border border-[#E9C79A]/15 bg-black/85 p-4 backdrop-blur-sm">
                <p className="text-xs font-medium tracking-[0.08em] text-[#E9C79A]">
                  {BRAND_CONTENT.visit.mapNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default VisitSection;
