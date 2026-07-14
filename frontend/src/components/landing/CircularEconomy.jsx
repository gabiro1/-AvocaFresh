import { m } from 'framer-motion';
import { ArrowRight, Sprout, FlaskConical, Droplets, Leaf, TrendingUp, Recycle } from 'lucide-react';
import FadeIn from '../motion/FadeIn';

const flow = [
  { icon: Sprout, label: 'Avocado farmers', sub: 'Northern & Western provinces' },
  { icon: Recycle, label: 'By-products', sub: 'Peels, seeds, surplus fruit' },
  { icon: FlaskConical, label: 'Processing', sub: 'Low-heat extraction' },
  { icon: Droplets, label: 'Natural coating', sub: 'Food-grade formulation' },
  { icon: Leaf, label: 'Produce protection', sub: 'Breathable barrier' },
  { icon: TrendingUp, label: 'Reduced food loss', sub: 'More value retained' },
];

export default function CircularEconomy() {
  return (
    <section className="relative bg-forest-900 py-28 lg:py-40 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-primary/5 blur-[160px]" />
        <div className="absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-avoca-400/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          {/* Text */}
          <div>
            <FadeIn>
              <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-avoca-400/60">
                Circular economy
              </span>
              <h2
                className="font-display font-bold tracking-[-0.03em] text-white"
                style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1.05 }}
              >
                FROM WASTE<br />
                <span className="text-avoca-400/80">TO FRESHNESS.</span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60 lg:text-base">
                AvocaFresh creates value from avocado by-products that would otherwise be discarded,
                turning them into a natural coating that protects fresh produce and reduces food loss.
              </p>
            </FadeIn>

            <div className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-white/[0.06]">
              {[
                { num: '300+', label: 'Farmers supplying by-products' },
                { num: '25–40%', label: 'Reported loss reduction' },
                { num: '14–21', label: 'Extra days of market window' },
              ].map((stat, i) => (
                <m.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="bg-white/[0.03] px-4 py-5 text-center"
                >
                  <span className="block font-display text-xl font-bold text-primary/80">{stat.num}</span>
                  <span className="mt-1 block text-[10px] leading-tight text-white/35">{stat.label}</span>
                </m.div>
              ))}
            </div>
          </div>

          {/* Flow — horizontal on mobile, stacked on lg */}
          <div className="flex flex-col gap-3">
            {flow.map((step, i) => (
              <m.div
                key={step.label}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="flex items-center gap-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                  <step.icon className="h-4.5 w-4.5 text-avoca-400/70" />
                </div>
                <div className="flex-1">
                  <span className="block text-sm font-semibold text-white/80">{step.label}</span>
                  <span className="block text-[11px] text-white/35">{step.sub}</span>
                </div>
                {i < flow.length - 1 && (
                  <ArrowRight className="hidden h-3.5 w-3.5 text-white/15 lg:block" />
                )}
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
