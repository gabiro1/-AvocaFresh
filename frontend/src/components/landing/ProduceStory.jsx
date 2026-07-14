import { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Apple, CircleDot, Cherry, Wheat } from 'lucide-react';
import FadeIn from '../motion/FadeIn';

const produce = [
  {
    id: 'avocado',
    name: 'Hass Avocado',
    icon: Apple,
    challenge: 'Moisture loss and ripening during storage and transport.',
    method: 'Dip or spray after washing and sorting.',
    value: 'More flexibility between harvest and market delivery.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    icon: CircleDot,
    challenge: 'Skin damage and moisture evaporation post-harvest.',
    method: 'Light spray application before packaging.',
    value: 'Improved appearance through the distribution window.',
  },
  {
    id: 'mango',
    name: 'Mango',
    icon: Cherry,
    challenge: 'Rapid ripening and surface deterioration after harvest.',
    method: 'Dip application following wash and dry steps.',
    value: 'Extended handling window for long-distance transport.',
  },
  {
    id: 'banana',
    name: 'Banana',
    icon: Wheat,
    challenge: 'Premature ripening and browning during storage.',
    method: 'Spray or dip during post-harvest processing.',
    value: 'Greater control over ripening timeline.',
  },
];

export default function ProduceStory() {
  const [active, setActive] = useState(0);
  const cur = produce[active];
  const Icon = cur.icon;

  return (
    <section className="relative bg-background py-28 lg:py-40">
      <div className="mx-auto max-w-6xl px-6">
        <FadeIn>
          <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Produce solutions
          </span>
          <h2
            className="font-display font-bold tracking-[-0.03em]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1 }}
          >
            Tailored for<br /><span className="text-muted-foreground/40">each crop.</span>
          </h2>
        </FadeIn>

        <div className="mt-14 grid gap-12 lg:grid-cols-[200px_1fr] lg:gap-16">
          {/* Selector */}
          <div className="flex flex-row gap-3 lg:flex-col lg:gap-0">
            {produce.map((p, i) => {
              const PIcon = p.icon;
              return (
                <button
                  key={p.id}
                  onClick={() => setActive(i)}
                  className={`group relative flex items-center gap-2 text-left transition-all lg:py-3 ${
                    active === i ? '' : 'opacity-30 hover:opacity-60'
                  }`}
                >
                  {active === i && (
                    <m.div
                      layoutId="produceDot"
                      className="absolute -left-3 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <PIcon className={`h-4 w-4 ${active === i ? 'text-primary' : 'text-muted-foreground/40'}`} />
                  <span className="font-display text-base font-semibold tracking-tight lg:text-xl">
                    {p.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="min-h-[200px]">
            <AnimatePresence mode="wait">
              <m.div
                key={cur.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">{cur.name}</h3>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  {[
                    { label: 'Challenge', text: cur.challenge },
                    { label: 'Application', text: cur.method },
                    { label: 'Potential value', text: cur.value },
                  ].map((row) => (
                    <div key={row.label}>
                      <h4 className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">
                        {row.label}
                      </h4>
                      <p className={`text-sm leading-relaxed ${
                        row.label === 'Potential value' ? 'text-foreground font-medium' : 'text-muted-foreground'
                      }`}>
                        {row.text}
                      </p>
                    </div>
                  ))}
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
