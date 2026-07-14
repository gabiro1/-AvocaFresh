import { Link } from 'react-router-dom';
import { Heart, Target, Eye, Users, Leaf, Award, ArrowRight } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const values = [
  {
    icon: Leaf,
    title: 'Sustainability',
    description: 'Every decision we make considers our environmental footprint. From water conservation to biodegradable packaging, sustainability is at our core.',
  },
  {
    icon: Award,
    title: 'Excellence',
    description: 'We pursue the highest standards in every avocado we export. Our rigorous quality control ensures only the best reaches our customers.',
  },
  {
    icon: Heart,
    title: 'Community',
    description: 'We invest in the communities where we operate. Fair wages, education programs, and healthcare access for farming families.',
  },
  {
    icon: Users,
    title: 'Partnership',
    description: 'We build lasting relationships with farmers, customers, and communities based on trust, transparency, and mutual growth.',
  },
];

const milestones = [
  { year: '2018', event: 'AvocaFresh founded in Kigali, Rwanda' },
  { year: '2019', event: 'First export shipment to European markets' },
  { year: '2020', event: 'Expanded to 50+ farmer cooperatives' },
  { year: '2021', event: 'Achieved GlobalG.A.P. certification' },
  { year: '2022', event: 'Opened state-of-the-art processing facility' },
  { year: '2023', event: 'Exported to 15+ countries across 3 continents' },
  { year: '2024', event: 'Launched IoT-enabled farm monitoring system' },
];

export default function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                About <span className="text-primary">AvocaFresh</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Rwanda&apos;s leading avocado export company, dedicated to bringing premium Hass avocados
                from Rwandan orchards to global markets through sustainable technology and ethical practices.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <FadeIn>
              <div>
                <h2 className="text-3xl font-bold">Our Story</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  AvocaFresh was born from a simple observation: Rwanda&apos;s volcanic soil and tropical highlands
                  produce some of the world&apos;s finest avocados, yet local farmers lacked access to international
                  markets. Founded in 2018, we set out to bridge that gap.
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  Today, we work with over 200 farming cooperatives across Rwanda&apos;s Western and Southern provinces,
                  sourcing Hass, Fuerte, and Reed avocados grown at elevations between 1,200 and 2,000 meters.
                  Our vertically integrated operation covers everything from farm monitoring to cold-chain logistics,
                  ensuring every avocado meets the exacting standards of European, Middle Eastern, and Asian markets.
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  We&apos;re not just an export company — we&apos;re a catalyst for rural transformation. Every box of
                  avocados we ship represents higher incomes, better schools, and stronger communities across Rwanda.
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-avoca-50 p-6 text-center">
                  <div className="text-3xl font-bold text-primary">200+</div>
                  <p className="mt-1 text-sm text-muted-foreground">Farmer Cooperatives</p>
                </div>
                <div className="rounded-xl bg-avoca-50 p-6 text-center">
                  <div className="text-3xl font-bold text-primary">15+</div>
                  <p className="mt-1 text-sm text-muted-foreground">Countries Served</p>
                </div>
                <div className="rounded-xl bg-avoca-50 p-6 text-center">
                  <div className="text-3xl font-bold text-primary">5,000+</div>
                  <p className="mt-1 text-sm text-muted-foreground">Farmers Supported</p>
                </div>
                <div className="rounded-xl bg-avoca-50 p-6 text-center">
                  <div className="text-3xl font-bold text-primary">98%</div>
                  <p className="mt-1 text-sm text-muted-foreground">Customer Satisfaction</p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <FadeIn>
              <h2 className="text-3xl font-bold">Mission, Vision & Values</h2>
            </FadeIn>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <FadeIn delay={0}>
              <Card className="h-full border-avoca-100 bg-avoca-50/50">
                <CardContent className="pt-6">
                  <Target className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 font-semibold">Our Mission</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    To connect Rwandan avocado farmers with global markets while ensuring sustainable
                    practices, fair compensation, and community development.
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
            <FadeIn delay={0.1}>
              <Card className="h-full border-avoca-100 bg-avoca-50/50">
                <CardContent className="pt-6">
                  <Eye className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 font-semibold">Our Vision</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    To be Africa&apos;s most trusted avocado export brand, known for quality, transparency,
                    and positive impact on farming communities.
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
            <FadeIn delay={0.2}>
              <Card className="h-full border-avoca-100 bg-avoca-50/50">
                <CardContent className="pt-6">
                  <Heart className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 font-semibold">Our Promise</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Every avocado we export creates value for farmers, their families, and their
                    communities — from orchard to global market.
                  </p>
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <Card key={value.title} className="border-avoca-100 bg-background">
                <CardContent className="pt-6">
                  <value.icon className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 font-semibold">{value.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <FadeIn>
              <h2 className="text-3xl font-bold">Our Journey</h2>
              <p className="mt-3 text-muted-foreground">
                Key milestones in our mission to connect Rwanda to the world.
              </p>
            </FadeIn>
          </div>
          <div className="mt-12 max-w-2xl mx-auto">
            {milestones.map((m, i) => (
              <FadeIn key={m.year} delay={i * 0.05}>
                <div className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                      {m.year.slice(2)}
                    </div>
                    {i < milestones.length - 1 && (
                      <div className="w-px flex-1 bg-border" />
                    )}
                  </div>
                  <div className="pb-8">
                    <p className="text-sm font-semibold text-primary">{m.year}</p>
                    <p className="mt-1 text-muted-foreground">{m.event}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-avoca-50 py-20">
        <div className="container text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold">Partner With Us</h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              Whether you&apos;re a distributor, retailer, or food processor, we&apos;d love to discuss
              how AvocaFresh can meet your avocado needs.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/request-product">
                  Request Product <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">Contact Us</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
