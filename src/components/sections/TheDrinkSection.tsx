import { useState } from 'react';
import { BRAND_CONTENT } from '../../content/brand';
import { RevealHeadline } from '../motion/RevealHeadline';

type LayerId = (typeof BRAND_CONTENT.drink.layers)[number]['id'];

export function TheDrinkSection() {
  const [activeId, setActiveId] = useState<LayerId>('espresso');
  const layers = BRAND_CONTENT.drink.layers;
  const activeLayer = layers.find((layer) => layer.id === activeId) ?? layers[0];

  const isSelected = (id: LayerId) => activeId === id;

  return (
    <section
      id="the-drink"
      aria-labelledby="the-drink-heading"
      className="border-t border-[#E9C79A]/15 bg-black py-24 lg:py-32"
    >
      <div className="spark-container">
        <div className="spark-grid mb-14 items-end lg:mb-20">
          <div className="col-span-4 md:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#E9C79A]">
              {BRAND_CONTENT.drink.eyebrow}
            </p>
            <RevealHeadline
              id="the-drink-heading"
              text={BRAND_CONTENT.drink.heading}
              className="font-display font-normal text-[#F6EBDD]"
              style={{ fontSize: 'var(--type-display-lg)', lineHeight: 1.06 }}
            />
          </div>
          <div className="col-span-4 md:col-span-5">
            <p className="text-[#E9C79A]/90">
              Inspect each component of the cup. Select a layer to isolate its temperature, texture,
              and pour timing.
            </p>
          </div>
        </div>

        <div className="spark-grid items-center gap-y-12">
          {/* Interactive Architectural Cup Layer Visualizer */}
          <div className="col-span-4 flex flex-col items-center justify-center rounded-3xl border border-[#E9C79A]/15 bg-[#080503] p-8 md:col-span-5 lg:p-12">
            <svg
              viewBox="0 0 260 320"
              className="w-full max-w-[240px] overflow-visible"
              role="img"
              aria-label={`Layered iced coffee diagram highlighting ${activeLayer.name}`}
            >
              <defs>
                <clipPath id="drink-diagram-cup">
                  <path d="M52 56 L208 56 L184 280 C183 287 177 292 170 292 L90 292 C83 292 77 287 76 280 Z" />
                </clipPath>
              </defs>

              {/* Cup Silhouette */}
              <path
                d="M42 46 L218 46 C221 46 223 48 223 51 C223 54 221 56 218 56 L42 56 C39 56 37 54 37 51 C37 48 39 46 42 46 Z"
                stroke="#E9C79A"
                strokeOpacity="0.65"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M52 56 L76 280 C77 287 83 292 90 292 L170 292 C177 287 183 287 184 280 L208 56"
                stroke="#E9C79A"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                fill="none"
              />

              <g clipPath="url(#drink-diagram-cup)">
                {/* Milk Base Layer */}
                <g
                  onClick={() => {
                    setActiveId('milk');
                  }}
                  className="cursor-pointer motion-medium transition-all"
                  style={{
                    opacity: isSelected('milk') ? 1 : 0.42,
                    transform: isSelected('milk') ? 'translateY(-4px)' : 'translateY(0)',
                  }}
                >
                  <rect x="48" y="150" width="164" height="145" fill="#E9C79A" fillOpacity="0.28" />
                  <path
                    d="M48 164 Q100 144 134 168 T212 160 L212 295 L48 295 Z"
                    fill="#F6EBDD"
                    fillOpacity={isSelected('milk') ? 0.34 : 0.18}
                  />
                </g>

                {/* Espresso Crema Top Layer */}
                <g
                  onClick={() => {
                    setActiveId('espresso');
                  }}
                  className="cursor-pointer motion-medium transition-all"
                  style={{
                    opacity: isSelected('espresso') ? 1 : 0.42,
                    transform: isSelected('espresso') ? 'translateY(-6px)' : 'translateY(0)',
                  }}
                >
                  <path
                    d="M48 82 L212 82 L212 168 Q168 188 128 162 Q88 138 48 164 Z"
                    fill="#3A1F0E"
                  />
                  <path
                    d="M48 82 L212 82 L212 96 Q130 108 48 94 Z"
                    fill="#E9C79A"
                    fillOpacity={isSelected('espresso') ? 0.72 : 0.36}
                  />
                </g>

                {/* Clear Crystal Ice Cubes */}
                <g
                  onClick={() => {
                    setActiveId('ice');
                  }}
                  className="cursor-pointer motion-medium transition-all"
                  style={{
                    opacity: isSelected('ice') ? 1 : 0.42,
                    transform: isSelected('ice') ? 'translateY(-8px)' : 'translateY(0)',
                  }}
                >
                  <rect
                    x="74"
                    y="66"
                    width="42"
                    height="42"
                    rx="7"
                    transform="rotate(-11 95 87)"
                    fill="#F6EBDD"
                    fillOpacity={isSelected('ice') ? 0.24 : 0.1}
                    stroke="#F6EBDD"
                    strokeOpacity={isSelected('ice') ? 0.95 : 0.5}
                    strokeWidth="1.5"
                  />
                  <rect
                    x="132"
                    y="72"
                    width="44"
                    height="44"
                    rx="7"
                    transform="rotate(9 154 94)"
                    fill="#F6EBDD"
                    fillOpacity={isSelected('ice') ? 0.24 : 0.1}
                    stroke="#F6EBDD"
                    strokeOpacity={isSelected('ice') ? 0.95 : 0.5}
                    strokeWidth="1.5"
                  />
                  <rect
                    x="102"
                    y="122"
                    width="40"
                    height="40"
                    rx="7"
                    transform="rotate(18 122 142)"
                    fill="#F6EBDD"
                    fillOpacity={isSelected('ice') ? 0.22 : 0.08}
                    stroke="#F6EBDD"
                    strokeOpacity={isSelected('ice') ? 0.9 : 0.45}
                    strokeWidth="1.5"
                  />
                </g>
              </g>

              {/* Active callout pointer */}
              <line
                x1="216"
                x2="248"
                y1={activeId === 'espresso' ? 116 : activeId === 'ice' ? 92 : 220}
                y2={activeId === 'espresso' ? 116 : activeId === 'ice' ? 92 : 220}
                stroke="#E9C79A"
                strokeWidth="1.5"
                className="motion-medium transition-all"
              />
              <circle
                cx="216"
                cy={activeId === 'espresso' ? 116 : activeId === 'ice' ? 92 : 220}
                r="4"
                fill="#E9C79A"
                className="motion-medium transition-all"
              />
            </svg>

            <div className="mt-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E9C79A]/80">
              <span>Active Layer</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F6EBDD]">{activeLayer.name}</span>
            </div>
          </div>

          {/* Interactive Layer Controls & Spec Readout */}
          <div className="col-span-4 flex flex-col gap-4 md:col-span-7">
            {layers.map((layer, index) => {
              const active = isSelected(layer.id);
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    setActiveId(layer.id);
                  }}
                  aria-pressed={active}
                  className={`group flex w-full flex-col gap-3 rounded-2xl border p-6 text-left motion-medium transition-all active:scale-[0.99] ${
                    active
                      ? 'border-[#C8832F] bg-[#3A1F0E]/45'
                      : 'border-[#E9C79A]/15 bg-[#080503] hover:border-[#E9C79A]/45 hover:bg-[#3A1F0E]/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold tabular-nums tracking-[0.2em] text-[#E9C79A]/80">
                        0{String(index + 1)}
                      </span>
                      <span className="font-display text-2xl text-[#F6EBDD] md:text-3xl">
                        {layer.name}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold tracking-[0.06em] motion-fast transition-colors ${
                        active
                          ? 'bg-[#C8832F] text-black'
                          : 'border border-[#E9C79A]/25 text-[#E9C79A] group-hover:border-[#E9C79A]/60'
                      }`}
                    >
                      {active ? 'Inspecting' : 'Inspect'}
                    </span>
                  </div>

                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#E9C79A]">
                    {layer.spec}
                  </p>

                  {active && (
                    <p className="pt-1 text-base leading-relaxed text-[#F6EBDD]/90">
                      {layer.description}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TheDrinkSection;
