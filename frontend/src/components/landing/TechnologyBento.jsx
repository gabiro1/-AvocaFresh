import { Sprout, FlaskConical, Package, Droplets, Timer, Shield } from 'lucide-react';
import FadeIn from '../motion/FadeIn';
import { Card, CardContent } from '../ui/card';

const cards = [
  {
    icon: Sprout,
    title: 'Natural coating',
    desc: 'Avocado peels, seeds, and surplus fruit become inputs for a food-grade formulation that helps protect fresh produce.',
    span: 'lg:col-span-2',
    accent: true,
  },
  {
    icon: FlaskConical,
    title: 'Batch quality control',
    desc: 'Every 200L batch undergoes pH, viscosity, and microbial safety checks before packaging.',
  },
  {
    icon: Package,
    title: 'Distribution ready',
    desc: 'Packaged in 5L jerry cans and 20L drums for scalable application.',
  },
  {
    icon: Droplets,
    title: 'Low-heat extraction',
    desc: 'Carefully controlled process to preserve natural lipids and waxes from avocado by-products.',
  },
  {
    icon: Timer,
    title: '20–30 second application',
    desc: 'Produce is dipped or sprayed, then air-dried for 5–10 minutes. No special equipment needed.',
  },
  {
    icon: Shield,
    title: 'Breathable protective layer',
    desc: 'After drying, the coating forms a breathable barrier that helps reduce moisture loss and slow ripening.',
    span: 'lg:col-span-2',
  },
];

export default function TechnologyBento() {
  return (
    <section id="technology" className="relative bg-forest-900 py-28 lg:py-40">
      <div className="pointer-events-none absolute inset-0 opacity-[0.025]" aria-hidden>
        <div className="h-full w-full" style={{
          backgroundImage: 'linear-gradient(hsl(142,71%,45%) 1px, transparent 1px), linear-gradient(90deg, hsl(142,71%,45%) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }} />
      </div>

      <div className="relative mx-auto max-w-6xl px-6">
        <FadeIn>
          <span className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-avoca-400/50">
            Technology
          </span>
          <h2
            className="font-display font-bold tracking-[-0.03em] text-white"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1 }}
          >
            From by-product<br /><span className="text-avoca-400/70">to barrier.</span>
          </h2>
        </FadeIn>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => (
            <FadeIn key={c.title} delay={i * 0.06}>
              <Card className={`h-full border-white/[0.06] bg-white/[0.04] ${c.span || ''}`}>
                <CardContent className="flex h-full flex-col p-5">
                  <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-avoca-500/10">
                    <c.icon className="h-4.5 w-4.5 text-avoca-400/70" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-white/90">{c.title}</h3>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-white/40">{c.desc}</p>
                </CardContent>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
