import { useState } from 'react';
import { BRAND_CONTENT } from '../../content/brand';
import { MagneticLink } from '../motion/MagneticButton';
import { RevealHeadline } from '../motion/RevealHeadline';

export type DrinkSizeId = (typeof BRAND_CONTENT.menu.sizes)[number]['id'];

export interface SelectedDrinkOrder {
  drinkName: string;
  sizeLabel: string;
  volume: string;
  priceText: string;
}

interface MenuSectionProps {
  onSelectDrink: (selection: SelectedDrinkOrder) => void;
}

export function MenuSection({ onSelectDrink }: MenuSectionProps) {
  const [sizeId, setSizeId] = useState<DrinkSizeId>('m');
  const [pickedId, setPickedId] = useState<string>(BRAND_CONTENT.menu.items[0].id);

  const activeSize =
    BRAND_CONTENT.menu.sizes.find((sz) => sz.id === sizeId) ?? BRAND_CONTENT.menu.sizes[1];

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="border-t border-[#E9C79A]/15 bg-black py-24 lg:py-32"
    >
      <div className="spark-container">
        <div className="spark-grid mb-14 items-end gap-y-8 lg:mb-16">
          <div className="col-span-4 md:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
              {BRAND_CONTENT.menu.eyebrow}
            </p>
            <RevealHeadline
              id="menu-heading"
              text={BRAND_CONTENT.menu.heading}
              className="font-display font-normal text-[#F6EBDD]"
              style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
            />
          </div>

          {/* Interactive Size Selector */}
          <div className="col-span-4 flex flex-col gap-3 md:col-span-5 md:items-end">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E9C79A]">
              Cup Size
            </span>
            <div
              role="group"
              aria-label="Select drink size"
              className="inline-flex rounded-full border border-[#E9C79A]/25 bg-[#080503] p-1"
            >
              {BRAND_CONTENT.menu.sizes.map((size) => {
                const selected = size.id === sizeId;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => {
                      setSizeId(size.id);
                    }}
                    aria-pressed={selected}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold motion-fast transition-all active:scale-[0.97] ${
                      selected ? 'bg-[#C8832F] text-black' : 'text-[#E9C79A] hover:text-[#F6EBDD]'
                    }`}
                  >
                    <span>{size.label}</span>
                    <span
                      className={`text-xs font-normal ${
                        selected ? 'text-black/80' : 'text-[#E9C79A]/65'
                      }`}
                    >
                      {size.volume}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#E9C79A]/70 md:text-right">{BRAND_CONTENT.menu.note}</p>
          </div>
        </div>

        {/* Menu Variants Grid */}
        <div className="spark-grid">
          {BRAND_CONTENT.menu.items.map((item, idx) => {
            const total = (item.basePrice + activeSize.delta).toFixed(2);
            const priceText = `$${total}`;
            const isPicked = pickedId === item.id;

            return (
              <article
                key={item.id}
                className={`col-span-4 flex flex-col justify-between gap-6 rounded-2xl border p-7 motion-medium transition-colors md:col-span-6 ${
                  isPicked
                    ? 'border-[#E9C79A]/60 bg-[#3A1F0E]/35'
                    : 'border-[#E9C79A]/15 bg-[#080503] hover:border-[#E9C79A]/35'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs font-semibold tabular-nums tracking-[0.2em] text-[#E9C79A]/75">
                      0{String(idx + 1)} · {activeSize.volume}
                    </span>
                    <span className="font-display text-2xl tabular-nums text-[#F6EBDD]">
                      {priceText}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-normal text-[#F6EBDD] md:text-3xl">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#E9C79A]/85 md:text-base">{item.notes}</p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#E9C79A]/10 pt-5">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#E9C79A]/75">
                    {isPicked ? 'Selected for pickup' : `Size ${activeSize.label}`}
                  </span>
                  <MagneticLink
                    href="#visit"
                    onClick={() => {
                      setPickedId(item.id);
                      onSelectDrink({
                        drinkName: item.name,
                        sizeLabel: activeSize.label,
                        volume: activeSize.volume,
                        priceText,
                      });
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-[#C8832F] px-5 text-sm font-semibold text-black hover:bg-[#D9943E] active:scale-[0.97]"
                  >
                    Order {activeSize.label}
                  </MagneticLink>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default MenuSection;
