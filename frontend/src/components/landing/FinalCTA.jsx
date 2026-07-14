import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';

export default function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-background py-28 lg:py-40">
      {/* Atmospheric glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[hsl(142,71%,45%)]/[0.04] blur-[120px]" />
      </div>

      {/* Structural lines */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-0 h-full w-px bg-foreground/[0.04]" />
        <div className="absolute right-[8%] top-0 h-full w-px bg-foreground/[0.04]" />
        <div className="absolute left-0 top-[20%] h-px w-full bg-foreground/[0.04]" />
        <div className="absolute left-0 bottom-[20%] h-px w-full bg-foreground/[0.04]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <m.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-display font-bold tracking-[-0.03em]"
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', lineHeight: 1.05 }}
          >
            PROTECT MORE<br />
            <span className="text-muted-foreground/50">OF WHAT YOU HARVEST.</span>
          </m.h2>

          <m.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-6 text-base leading-relaxed text-muted-foreground lg:text-lg"
          >
            Explore AvocaFresh for your farm, cooperative, packhouse, or produce operation.
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-8 flex flex-wrap justify-center gap-4"
          >
            <Button asChild size="lg" className="gap-2">
              <Link to="/request-product">
                Request AvocaFresh
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link to="/contact">
                Talk to our team
              </Link>
            </Button>
          </m.div>
        </div>
      </div>
    </section>
  );
}
