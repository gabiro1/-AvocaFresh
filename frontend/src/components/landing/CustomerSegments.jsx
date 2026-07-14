import { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Users, Building2, Warehouse, Ship, Factory } from 'lucide-react';

const segments = [
  {
    id: 'farmers',
    label: 'Farmers',
    icon: Users,
    problem: 'Smallholder farmers face significant post-harvest losses due to limited access to preservation technology.',
    solution: 'AvocaFresh provides an affordable, easy-to-apply coating that extends the window between harvest and sale.',
    value: 'More time to bring produce to market, reducing waste and improving income potential.',
  },
  {
    id: 'cooperatives',
    label: 'Cooperatives',
    icon: Building2,
    problem: 'Cooperatives aggregate produce from many farmers, creating bottlenecks at collection and sorting stages.',
    solution: 'A simple dip or spray step integrated into the cooperative workflow protects produce early in the chain.',
    value: 'Better quality at aggregation points, stronger bargaining position with buyers.',
  },
  {
    id: 'packhouses',
    label: 'Packhouses',
    icon: Warehouse,
    problem: 'Packhouses need produce to maintain quality through washing, sorting, and packaging operations.',
    solution: 'AvocaFresh coating is applied during existing wash and sort steps — no additional equipment required.',
    value: 'Reduced rejections, improved pack-out rates, consistent produce quality.',
  },
  {
    id: 'exporters',
    label: 'Exporters',
    icon: Ship,
    problem: 'Fresh produce must remain market-ready across extended handling and transport windows.',
    solution: 'A post-harvest coating applied before storage or shipment helps protect produce through transit.',
    value: 'Greater flexibility in produce handling and market coordination.',
  },
  {
    id: 'agribusinesses',
    label: 'Agribusinesses',
    icon: Factory,
    problem: 'Large-scale operations need scalable solutions that integrate into existing processing lines.',
    solution: 'AvocaFresh is packaged in 5L and 20L containers, designed for operational-scale application.',
    value: 'Scalable post-harvest protection across diverse produce categories.',
  },
];

export default function CustomerSegments() {
  const [active, setActive] = useState(0);
  const current = segments[active];

  return (
    <section className="relative bg-background py-28 lg:py-40">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <m.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-4 block text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
        >
          Who we serve
        </m.span>

        <m.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display font-bold tracking-[-0.03em]"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1.05 }}
        >
          BUILT FOR THE<br />
          <span className="text-muted-foreground/50">SUPPLY CHAIN.</span>
        </m.h2>

        <div className="mt-14 grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
          {/* Tab selector */}
          <div className="flex flex-col gap-1">
            {segments.map((seg, i) => (
              <button
                key={seg.id}
                onClick={() => setActive(i)}
                className={`group flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-all ${
                  active === i
                    ? 'border-primary/20 bg-primary/5'
                    : 'border-transparent hover:bg-muted/50'
                }`}
              >
                <seg.icon className={`h-4 w-4 shrink-0 ${active === i ? 'text-primary' : 'text-muted-foreground/50'}`} />
                <span className={`text-sm font-medium ${active === i ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {seg.label}
                </span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="min-h-[240px]">
            <AnimatePresence mode="wait">
              <m.div
                key={current.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border/60 bg-muted/30">
                    <current.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-foreground">{current.label}</h3>
                </div>

                <div className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <h4 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">Problem</h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">{current.problem}</p>
                  </div>
                  <div>
                    <h4 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">AvocaFresh</h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">{current.solution}</p>
                  </div>
                  <div>
                    <h4 className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">Potential value</h4>
                    <p className="text-sm leading-relaxed text-foreground">{current.value}</p>
                  </div>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
