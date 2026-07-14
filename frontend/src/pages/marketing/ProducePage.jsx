import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Apple, Calendar, MapPin } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const varieties = [
  {
    name: 'Hass',
    subtitle: 'The Gold Standard',
    description: 'Our flagship variety. Thick, pebbly skin that turns deep purple-black when ripe. Rich, creamy flesh with a nutty flavor. The most sought-after avocado variety in global markets.',
    color: 'bg-emerald-800 dark:bg-emerald-900',
    features: [
      { label: 'Season', value: 'March - September' },
      { label: 'Weight', value: '150-300g' },
      { label: 'Shelf Life', value: '14-21 days' },
      { label: 'Best For', value: 'Retail, Food Service' },
    ],
    quality: ['High oil content (15-20%)', 'Excellent transportability', 'Extended shelf life', 'Global market preference'],
  },
  {
    name: 'Fuerte',
    subtitle: 'The Classic',
    description: 'Smooth, thin green skin with a buttery, mild flavor. A heritage variety prized for its creamy texture and versatile culinary applications. Popular in European and Middle Eastern markets.',
    color: 'bg-green-600 dark:bg-green-800',
    features: [
      { label: 'Season', value: 'April - August' },
      { label: 'Weight', value: '200-400g' },
      { label: 'Shelf Life', value: '10-14 days' },
      { label: 'Best For', value: 'Wholesale, Processing' },
    ],
    quality: ['Smooth, thin skin', 'Mild, buttery flavor', 'Good for guacamole', 'Large fruit size'],
  },
  {
    name: 'Reed',
    subtitle: 'The Giant',
    description: 'Large, round fruit with thick green skin and a fresh, light flavor. Stays green when ripe, making it visually distinctive. Increasingly popular in Asian and specialty markets.',
    color: 'bg-lime-600 dark:bg-lime-800',
    features: [
      { label: 'Season', value: 'May - October' },
      { label: 'Weight', value: '250-500g' },
      { label: 'Shelf Life', value: '10-14 days' },
      { label: 'Best For', value: 'Specialty, Retail' },
    ],
    quality: ['Largest variety', 'Stays green when ripe', 'Mild, fresh flavor', 'Growing market demand'],
  },
];

const specifications = [
  { label: 'Growing Altitude', value: '1,200 - 2,000m' },
  { label: 'Soil Type', value: 'Volcanic, well-drained' },
  { label: 'Rainfall', value: '1,000 - 1,500mm annually' },
  { label: 'Irrigation', value: 'Drip + IoT-managed' },
  { label: 'Harvest Method', value: 'Hand-picked' },
  { label: 'Post-Harvest', value: 'Washed, sorted, cooled within 4 hours' },
];

export default function ProducePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Our <span className="text-primary">Produce</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Premium Rwandan avocados grown at high altitude in volcanic soil,
                delivering exceptional flavor, texture, and nutritional value.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <StaggerContainer className="grid gap-8 lg:grid-cols-3">
            {varieties.map((v) => (
              <Card key={v.name} className="overflow-hidden border-avoca-100">
                <div className={`${v.color} flex h-40 items-center justify-center`}>
                  <span className="text-6xl font-bold text-white/20">{v.name}</span>
                </div>
                <CardContent className="pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">{v.subtitle}</p>
                  <h3 className="mt-2 text-2xl font-bold">{v.name} Avocado</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{v.description}</p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {v.features.map((f) => (
                      <div key={f.label}>
                        <p className="text-xs font-medium text-muted-foreground">{f.label}</p>
                        <p className="text-sm font-medium">{f.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 space-y-1.5">
                    {v.quality.map((q) => (
                      <div key={q} className="flex items-center text-sm text-muted-foreground">
                        <CheckCircle className="mr-2 h-3.5 w-3.5 text-primary shrink-0" />
                        {q}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <FadeIn>
              <h2 className="text-3xl font-bold">Growing Conditions</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Rwanda&apos;s unique terroir — volcanic soil, high altitude, equatorial sunlight, and abundant
                rainfall — creates ideal conditions for avocado cultivation. Our farms are strategically
                located in the Western and Southern provinces, where these conditions are optimal.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {specifications.map((s) => (
                  <div key={s.label}>
                    <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                    <p className="text-sm font-medium">{s.value}</p>
                  </div>
                ))}
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <div className="rounded-2xl bg-avoca-50 p-8">
                <h3 className="text-xl font-bold">Quality Standards</h3>
                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <Apple className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Size Classification</p>
                      <p className="text-sm text-muted-foreground">Count 12-40 per 4kg box, calibrated by weight</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Ripeness Control</p>
                      <p className="text-sm text-muted-foreground">Harvested at 22-28% dry matter for optimal eating quality</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium">Traceability</p>
                      <p className="text-sm text-muted-foreground">QR code on every box links to farm, harvest date, and quality test results</p>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold">Interested in Our Avocados?</h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              We offer flexible order sizes and can customize packaging for your market.
              Request a sample or discuss your requirements today.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/request-product">
                  Request Product <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">Contact Sales</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
