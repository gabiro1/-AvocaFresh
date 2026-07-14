import { m } from 'framer-motion';
import FadeIn from '../motion/FadeIn';

const metrics = [
  {
    value: '14–21',
    unit: 'DAYS',
    description: 'A longer potential market window for fresh produce.',
    detail: 'Coated produce has more time between harvest and market delivery.',
  },
  {
    value: '25–40%',
    unit: 'LOSS REDUCTION',
    description: 'Company-reported reduction in post-harvest losses.',
    detail: 'Lower waste means more produce reaches consumers.',
  },
  {
    value: '300+',
    unit: 'FARMERS',
    description: 'Participating in the avocado by-product supply ecosystem.',
    detail: 'Creating new income streams from materials that were previously discarded.',
  },
];

export default function ImpactStory() {
  return (
    <section id="impact" className="relative bg-background py-28 lg:py-40">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-0 h-full w-px bg-border/30" />
        <div className="absolute right-[8%] top-0 h-full w-px bg-border/30" />
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-16 lg:grid-cols-[1fr_1fr] lg:gap-20">
          {/* Left: headline */}
          <div>
            <FadeIn>
              <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Impact
              </span>
              <h2
                className="font-display font-bold tracking-[-0.03em]"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1.05 }}
              >
                MORE PRODUCE.<br />
                MORE TIME.<br />
                <span className="text-muted-foreground/50">MORE VALUE RETAINED.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground lg:text-base">
                AvocaFresh helps address post-harvest loss by providing a natural, affordable
                coating that extends the window between harvest and market.
              </p>
            </FadeIn>
          </div>

          {/* Right: metrics */}
          <div className="space-y-8">
            {metrics.map((m2, i) => (
              <m.div
                key={m2.unit}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.1 }}
                className="group rounded-xl border border-border/40 bg-muted/10 p-6 transition-colors hover:bg-muted/20"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
                    {m2.value}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-primary">
                    {m2.unit}
                  </span>
                </div>
                <div className="mt-3 border-t border-border/40 pt-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {m2.description}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground/50">
                    {m2.detail}
                  </p>
                </div>
              </m.div>
            ))}

            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-[11px] text-muted-foreground/40"
            >
              All metrics are company-reported or observed in company trials. Figures represent potential outcomes
              that may vary based on produce type, handling conditions, and application consistency.
            </m.p>
          </div>
        </div>
      </div>
    </section>
  );
}
