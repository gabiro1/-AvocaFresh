import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight, Leaf, Shield, Droplets } from 'lucide-react';
import FadeIn from '../motion/FadeIn';
import StaggerContainer, { staggerItemVariants } from '../motion/StaggerContainer';

const features = [
  { icon: Leaf, label: 'Derived from avocado by-products' },
  { icon: Shield, label: 'Food-grade, natural formulation' },
  { icon: Droplets, label: 'Dip or spray in 20–30 seconds' },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50/60 to-background">
      <div className="container relative mx-auto px-6 pt-24 pb-20 lg:pt-32 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <FadeIn>
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-4 py-1.5 backdrop-blur-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Rwanda-born post-harvest technology
              </span>
            </div>
          </FadeIn>

          <FadeIn>
            <h1
              className="font-display font-bold tracking-tight"
              style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)', lineHeight: '1.05' }}
            >
              Freshness,
              <br />
              naturally{' '}
              <span className="text-primary">extended.</span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.1}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground lg:text-lg">
              A natural post-harvest coating derived from avocado by-products — designed
              to help fresh produce stay market-ready longer.
            </p>
          </FadeIn>

          <FadeIn delay={0.15}>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/request-product"
                className="group inline-flex items-center gap-2.5 rounded-full bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-all hover:bg-foreground/85"
              >
                Request AvocaFresh
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#technology"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                See the science
                <ArrowRight className="h-3 w-3" />
              </a>
            </div>
          </FadeIn>


        </div>

        {/* Feature chips */}
        <StaggerContainer className="mx-auto mt-12 flex max-w-2xl flex-wrap justify-center gap-3">
          {features.map((f) => (
            <m.div
              key={f.label}
              variants={staggerItemVariants}
              className="inline-flex items-center gap-2 rounded-full border border-border/50 bg-background/80 px-4 py-2 backdrop-blur-sm"
            >
              <f.icon className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">{f.label}</span>
            </m.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
