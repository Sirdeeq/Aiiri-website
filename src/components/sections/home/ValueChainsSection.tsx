import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { EditorialImageFrame } from '@/components/ui/EditorialImageFrame';
import { ReadMore, ReadMoreToggle } from '@/components/ui/ReadMore';
import { Section } from '@/components/ui/Section';
import { editorialImage } from '@/data/editorial-images';
import { VALUE_CHAINS } from '@/data/value-chains';

export function ValueChainsSection() {
  const [selectedId, setSelectedId] = useState(VALUE_CHAINS[0].id);
  const [showAll, setShowAll] = useState(false);
  const [highlightCount, setHighlightCount] = useState(3);
  const selected = VALUE_CHAINS.find((v) => v.id === selectedId) ?? VALUE_CHAINS[0];
  const visible = showAll ? VALUE_CHAINS : VALUE_CHAINS.slice(0, highlightCount);
  const teaser =
    selected.description.length > 88
      ? `${selected.description.slice(0, 88).trim()}…`
      : selected.description;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const apply = () => setHighlightCount(mq.matches ? 4 : 3);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return (
    <Section>
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="order-1 lg:order-2 lg:col-span-7">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Agricultural Value Chains
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
              Opportunities Across the Agricultural Ecosystem.
            </h2>
            <p className="mt-3 text-sm text-muted sm:text-base">
              A few highlighted chains first. Tap one for a short brief, then read more — or open
              the full set of {VALUE_CHAINS.length} chains.
            </p>

            <div className="mt-6 divide-y divide-hairline border-y border-hairline">
              {visible.map((chain) => {
                const isSelected = chain.id === selected.id;
                const displayIndex = VALUE_CHAINS.findIndex((item) => item.id === chain.id);
                return (
                  <button
                    key={chain.id}
                    type="button"
                    onClick={() => setSelectedId(chain.id)}
                    className={`flex min-h-14 w-full items-center justify-between gap-3 py-3.5 px-2 text-left transition-colors sm:px-3 ${
                      isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-elevated/50'
                    }`}
                  >
                    <div className="flex min-w-0 items-baseline gap-3 sm:gap-4">
                      <span
                        className={`shrink-0 font-display text-xs font-bold tabular-nums ${
                          isSelected ? 'text-primary' : 'text-muted'
                        }`}
                      >
                        {String(displayIndex + 1).padStart(2, '0')}
                      </span>
                      <h3
                        className={`font-display text-[15px] font-bold leading-snug sm:text-base ${
                          isSelected ? 'text-primary' : 'text-fg'
                        }`}
                      >
                        {chain.title}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-primary' : 'text-muted opacity-40'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            {VALUE_CHAINS.length > highlightCount ? (
              <div className="mt-1">
                <ReadMoreToggle
                  open={showAll}
                  onToggle={() => setShowAll((value) => !value)}
                  hiddenCount={VALUE_CHAINS.length - highlightCount}
                  moreLabel={`View all ${VALUE_CHAINS.length} value chains`}
                  lessLabel="Show highlights only"
                />
              </div>
            ) : null}
          </div>

          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <EditorialImageFrame
                key={selected.id}
                src={editorialImage(selected.id)}
                alt={selected.title}
                label="Value Chain Focus"
                caption={teaser}
                aspect="4/3"
                tone="green"
              />
              <div className="mt-4 rounded-xl border border-hairline bg-surface-elevated/60 p-4">
                <h3 className="font-display text-base font-bold text-fg">{selected.title}</h3>
                <ReadMore
                  preview={
                    <p className="mt-2 text-sm leading-relaxed text-muted">{teaser}</p>
                  }
                >
                  <p className="text-sm leading-relaxed text-muted">{selected.description}</p>
                </ReadMore>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
