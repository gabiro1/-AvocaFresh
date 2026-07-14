import { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import FadeIn from '../motion/FadeIn';

const steps = [
  { id: 'collect', num: '01', label: 'Collect', desc: 'Avocado peels, seeds, and surplus fruit are sourced from participating farmers and cooperatives in Rwanda\'s Northern and Western provinces.' },
  { id: 'extract', num: '02', label: 'Extract', desc: 'Raw materials are cleaned and processed using a low-heat extraction approach to preserve natural lipids and waxes.' },
  { id: 'formulate', num: '03', label: 'Formulate', desc: 'Extracted components are blended with plant-based polymers and food-grade additives to create the coating.' },
  { id: 'test', num: '04', label: 'QC Test', desc: 'Each 200L batch follows checks for pH, viscosity, and microbial safety before packaging.' },
  { id: 'apply', num: '05', label: 'Apply', desc: 'Produce is dipped or sprayed for approximately 20–30 seconds, then air-dried for 5–10 minutes.' },
  { id: 'protect', num: '06', label: 'Protect', desc: 'After drying, the coating forms a breathable layer that helps reduce moisture loss and slow ripening.' },
];

export default function ProcessSystem() {
  const [active, setActive] = useState(0);
  const cur = steps[active];

  return (
    <section id="process" className="relative bg-background py-28 lg:py-40">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          {/* Left — steps list */}
          <div>
            <FadeIn>
              <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                How it works
              </span>
              <h2
                className="font-display font-bold tracking-[-0.03em]"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)', lineHeight: 1 }}
              >
                A complete<br />cycle of<br /><span className="text-muted-foreground/40">protection.</span>
              </h2>
            </FadeIn>

            <div className="mt-10 space-y-0">
              {steps.map((step, i) => (
                <m.button
                  key={step.id}
                  onClick={() => setActive(i)}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                  className={`group flex w-full items-start gap-4 border-l-2 py-4 text-left transition-all ${
                    active === i
                      ? 'border-primary pl-4'
                      : 'border-border/40 pl-4 opacity-50 hover:opacity-80'
                  }`}
                >
                  <span className={`mt-0.5 font-display text-xs font-bold ${
                    active === i ? 'text-primary' : 'text-muted-foreground/40'
                  }`}>
                    {step.num}
                  </span>
                  <div>
                    <span className={`block text-sm font-semibold ${
                      active === i ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      {step.label}
                    </span>
                    <AnimatePresence mode="wait">
                      {active === i && (
                        <m.p
                          key={step.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="mt-1 text-[13px] leading-relaxed text-muted-foreground"
                        >
                          {step.desc}
                        </m.p>
                      )}
                    </AnimatePresence>
                  </div>
                </m.button>
              ))}
            </div>
          </div>

          {/* Right — active step visual */}
          <div className="flex items-center">
            <div className="w-full">
              <AnimatePresence mode="wait">
                <m.div
                  key={cur.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border border-border/40 bg-muted/20 p-8"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <span className="font-display text-lg font-bold text-primary">{cur.num}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold">{cur.label}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{cur.desc}</p>

                  <div className="mt-8 flex items-center gap-2 text-[11px] text-muted-foreground/40">
                    <ArrowDown className="h-3 w-3" />
                    <span>Step {active + 1} of {steps.length}</span>
                  </div>

                  {/* Progress dots */}
                  <div className="mt-4 flex gap-1.5">
                    {steps.map((s, i) => (
                      <button
                        key={s.id}
                        onClick={() => setActive(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === active ? 'w-6 bg-primary' : 'w-1.5 bg-border'
                        }`}
                      />
                    ))}
                  </div>
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
