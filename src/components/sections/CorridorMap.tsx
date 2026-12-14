import { MapPin } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EditorialImageFrame } from '@/components/ui/EditorialImageFrame';
import { CORRIDOR_NODES } from '@/data/countries';
import { editorialImage } from '@/data/editorial-images';

const HUBS = [
  {
    id: 'pennsylvania' as const,
    x: 135,
    y: 95,
    color: 'var(--secondary)',
    label: 'Pennsylvania, USA',
    labelY: 72,
  },
  {
    id: 'botswana' as const,
    x: 335,
    y: 195,
    color: 'var(--primary)',
    label: 'Botswana (Host Hub)',
    labelY: 225,
  },
  {
    id: 'toronto' as const,
    x: 470,
    y: 72,
    color: 'var(--accent)',
    label: 'Canada',
    labelY: 50,
  },
];

const ROUTES = [
  {
    id: 'pa-bw',
    d: 'M 135 95 Q 250 185 335 195',
    color: 'var(--primary)',
    hubs: ['pennsylvania', 'botswana'],
  },
  {
    id: 'bw-to',
    d: 'M 335 195 Q 420 130 470 72',
    color: 'var(--secondary)',
    hubs: ['botswana', 'toronto'],
  },
];

const SPRING = { type: 'spring' as const, stiffness: 380, damping: 34, mass: 0.7 };
const EASE = [0.22, 1, 0.36, 1] as const;

export function CorridorMap() {
  const layoutGroup = useId();
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(CORRIDOR_NODES[1].id);
  const [paused, setPaused] = useState(false);
  const activeNode = CORRIDOR_NODES.find((n) => n.id === activeId) ?? CORRIDOR_NODES[1];

  useEffect(() => {
    if (reduceMotion || paused) return;
    const timer = window.setInterval(() => {
      setActiveId((current) => {
        const index = CORRIDOR_NODES.findIndex((node) => node.id === current);
        return CORRIDOR_NODES[(index + 1) % CORRIDOR_NODES.length].id;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const selectHub = (id: string) => {
    setActiveId(id);
    setPaused(true);
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div
          className="relative overflow-hidden rounded-xl border border-border bg-surface-elevated p-6 sm:p-8"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
        >
          <svg
            viewBox="0 0 600 280"
            className="h-auto w-full"
            role="img"
            aria-label="Proposed Pennsylvania, Botswana, and Canada investment corridor"
          >
            <defs>
              <filter id={`${layoutGroup}-glow`} x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <motion.path
              d="M 40 220 Q 300 40 560 180"
              fill="none"
              stroke="var(--hairline)"
              strokeWidth="1"
              strokeDasharray="4 6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            />
            <motion.path
              d="M 40 150 Q 300 250 560 110"
              fill="none"
              stroke="var(--hairline)"
              strokeWidth="1"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.08 }}
            />

            {ROUTES.map((route, index) => {
              const lit = route.hubs.includes(activeId);
              return (
                <g key={route.id}>
                  <motion.path
                    d={route.d}
                    fill="none"
                    stroke={route.color}
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: 1,
                      opacity: lit ? 1 : 0.32,
                      strokeWidth: lit ? 2.75 : 1.75,
                    }}
                    transition={{
                      pathLength: { duration: reduceMotion ? 0 : 1.05, delay: index * 0.18, ease: EASE },
                      opacity: { duration: 0.35, ease: EASE },
                      strokeWidth: { duration: 0.35, ease: EASE },
                    }}
                  />
                  {!reduceMotion ? (
                    <motion.path
                      d={route.d}
                      fill="none"
                      stroke={route.color}
                      strokeWidth={lit ? 2.25 : 1.25}
                      strokeLinecap="round"
                      strokeDasharray="7 16"
                      animate={{ strokeDashoffset: [0, -23], opacity: lit ? 0.95 : 0.28 }}
                      transition={{
                        strokeDashoffset: { duration: 1.6, repeat: Infinity, ease: 'linear' },
                        opacity: { duration: 0.35, ease: EASE },
                      }}
                    />
                  ) : null}
                </g>
              );
            })}

            {HUBS.map((hub) => {
              const active = activeId === hub.id;
              return (
                <g
                  key={hub.id}
                  onClick={() => selectHub(hub.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={hub.label}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectHub(hub.id);
                    }
                  }}
                >
                  {active ? (
                    <motion.circle
                      cx={hub.x}
                      cy={hub.y}
                      r={18}
                      fill={hub.color}
                      initial={false}
                      animate={
                        reduceMotion
                          ? { opacity: 0.22, r: 16 }
                          : { opacity: [0.28, 0.06, 0.28], r: [12, 24, 12] }
                      }
                      transition={
                        reduceMotion
                          ? { duration: 0.2 }
                          : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                      }
                    />
                  ) : (
                    <circle cx={hub.x} cy={hub.y} r={12} fill={hub.color} opacity="0.16" />
                  )}
                  <motion.circle
                    cx={hub.x}
                    cy={hub.y}
                    fill={hub.color}
                    filter={active ? `url(#${layoutGroup}-glow)` : undefined}
                    animate={{ r: active ? 7.5 : 5.5 }}
                    transition={SPRING}
                    whileHover={{ r: 8 }}
                  />
                  <motion.text
                    x={hub.x}
                    y={hub.labelY}
                    textAnchor="middle"
                    fill="var(--fg)"
                    fontSize={hub.id === 'botswana' ? 13 : 12}
                    fontWeight={hub.id === 'botswana' ? 800 : 700}
                    animate={{ opacity: active ? 1 : 0.72 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    {hub.label}
                  </motion.text>
                </g>
              );
            })}
          </svg>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-hairline pt-4" role="tablist" aria-label="Corridor hubs">
            {CORRIDOR_NODES.map((node) => {
              const selected = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectHub(node.id)}
                  className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected ? 'text-primary-fg' : 'border border-border bg-surface text-muted hover:text-fg'
                  }`}
                >
                  {selected ? (
                    <motion.span
                      layoutId={`${layoutGroup}-pill`}
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={SPRING}
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {node.location}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5">
        <Badge variant="default">Proposed Corridor Hub</Badge>
        <div className="relative mt-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.32, ease: EASE }}
            >
              <EditorialImageFrame
                src={editorialImage(activeNode.id)}
                alt={activeNode.location}
                label="Corridor location"
                caption={activeNode.region}
                aspect="16/9"
                tone="teal"
                loading="eager"
              />
              <h3 className="mt-4 font-display text-2xl font-extrabold text-fg sm:text-3xl">
                {activeNode.location}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{activeNode.role}</p>
              <p className="mt-5 border-t border-hairline pt-4 text-xs text-muted">{activeNode.note}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
