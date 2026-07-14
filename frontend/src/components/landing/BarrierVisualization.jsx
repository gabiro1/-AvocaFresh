import { m } from 'framer-motion';
import { Crop, Droplets, Wind, ShieldCheck } from 'lucide-react';
import FadeIn from '../motion/FadeIn';

const stages = [
  { icon: Crop, label: 'Harvest', desc: 'Fresh from the farm' },
  { icon: Droplets, label: 'Applied', desc: 'Dip or spray, 20–30 sec' },
  { icon: Wind, label: 'Drying', desc: 'Air-dry 5–10 min' },
  { icon: ShieldCheck, label: 'Protected', desc: 'Breathable barrier' },
];

export default function BarrierVisualization() {
  return (
    <section className="relative overflow-hidden bg-muted/20 py-28 lg:py-40">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-xl text-center">
          <FadeIn>
            <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              The science
            </span>
            <h2
              className="font-display font-bold tracking-[-0.03em]"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1 }}
            >
              A thin layer.<br /><span className="text-muted-foreground/40">A longer window.</span>
            </h2>
            <p className="mt-4 text-sm text-muted-foreground lg:text-base">
              After application and air-drying, AvocaFresh forms a breathable coating
              around the produce surface.
            </p>
          </FadeIn>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {stages.map((st, i) => (
            <m.div
              key={st.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + i * 0.1 }}
              className="relative rounded-xl border border-border/40 bg-background/60 p-6 text-center"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <st.icon className="h-5 w-5 text-primary" />
              </div>
              <span className="block text-sm font-semibold">{st.label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{st.desc}</span>

              {i < 3 && (
                <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 translate-x-1/2 lg:block">
                  <svg viewBox="0 0 12 6" className="h-1.5 w-3 text-primary/30">
                    <path d="M0 3h8M7 0.5l3 2.5-3 2.5" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </div>
              )}
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
