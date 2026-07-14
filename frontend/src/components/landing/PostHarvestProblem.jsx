import { m } from 'framer-motion';

const steps = [
  { label: 'HARVESTED', loss: 0 },
  { label: 'SORTED', loss: 5 },
  { label: 'TRANSPORTED', loss: 15 },
  { label: 'STORED', loss: 25 },
  { label: 'MARKET', loss: 40 },
];

export default function PostHarvestProblem() {
  return (
    <section className="relative bg-background py-28 lg:py-40">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-24 items-center">
          {/* Left */}
          <div>
            <m.span
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="mb-6 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
            >
              The challenge
            </m.span>

            <m.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-bold tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1 }}
            >
              The harvest is
              <br />
              not the end of
              <br />
              the journey.
            </m.h2>

            <m.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground lg:text-base"
            >
              After crops leave the farm, value can be lost at every step — moisture loss,
              ripening, and physical damage reduce the market-ready volume before produce
              reaches the consumer.
            </m.p>

            <m.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="text-xs font-medium text-primary">
                AvocaFresh intervenes between harvest and market.
              </span>
            </m.div>
          </div>

          {/* Right — journey */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[10px] top-0 h-full w-px bg-border/40" />

            <div className="space-y-0">
              {steps.map((step, i) => (
                <m.div
                  key={step.label}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.12, duration: 0.4 }}
                  className="relative flex items-start gap-6 py-5"
                >
                  <div className="relative z-10 mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center">
                    <div
                      className={`h-2.5 w-2.5 rounded-full border-2 ${
                        i === steps.length - 1
                          ? 'border-destructive/70 bg-destructive/15'
                          : i >= 3
                          ? 'border-destructive/40 bg-destructive/5'
                          : 'border-primary/40 bg-primary/5'
                      }`}
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-semibold tracking-wider text-foreground">
                        {step.label}
                      </span>
                      {step.loss > 0 && (
                        <span className={`text-[11px] font-medium tabular-nums ${
                          step.loss >= 25 ? 'text-destructive/80' : 'text-muted-foreground/60'
                        }`}>
                          ~{step.loss}% loss
                        </span>
                      )}
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted/60">
                      <m.div
                        className={`h-full rounded-full ${
                          step.loss >= 25 ? 'bg-destructive/30' : 'bg-primary/20'
                        }`}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.max(step.loss, 2)}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 + i * 0.12, duration: 0.7, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                </m.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
