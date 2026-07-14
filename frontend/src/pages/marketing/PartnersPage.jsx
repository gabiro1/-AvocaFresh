import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Truck, Store, Factory, Handshake, CheckCircle } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const partnerTypes = [
  {
    icon: Truck,
    title: 'Distributors',
    description: 'Join our distribution network and bring Rwandan avocados to your market. We provide marketing support, consistent supply, and competitive margins.',
    benefits: ['Exclusive territory options', 'Marketing materials', 'Flexible order sizes', 'Priority supply'],
  },
  {
    icon: Store,
    title: 'Retailers',
    description: 'Stock AvocaFresh avocados in your stores. Our retail-ready packaging and point-of-sale materials make it easy to drive sales.',
    benefits: ['Retail-ready packaging', 'POS materials', 'Promotional support', 'Consistent quality'],
  },
  {
    icon: Factory,
    title: 'Processors',
    description: 'Supply your processing facility with premium avocados for guacamole, oils, cosmetics, or other value-added products.',
    benefits: ['Bulk pricing', 'Custom specifications', 'Reliable volume', 'Quality documentation'],
  },
  {
    icon: Building2,
    title: 'Food Service',
    description: 'Restaurants, hotels, and catering companies — we deliver consistent, premium avocados that elevate your menu.',
    benefits: ['Food service sizing', 'Flexible delivery', 'Grade consistency', 'Chef support'],
  },
];

const partnerBenefits = [
  'Direct access to premium Rwandan avocados',
  'Competitive pricing with volume discounts',
  'Full supply chain transparency',
  'Dedicated account management',
  'Marketing and promotional support',
  'Quality guarantee on every shipment',
];

export default function PartnersPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Our <span className="text-primary">Partners</span>
            </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Building a global network of trusted partners to deliver Rwanda&apos;s finest
                avocados to markets worldwide.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <StaggerContainer className="grid gap-6 md:grid-cols-2">
            {partnerTypes.map((type) => (
              <Card key={type.title} className="border-avoca-100">
                <CardContent className="pt-6">
                  <type.icon className="h-10 w-10 text-primary" />
                  <h3 className="mt-4 text-lg font-semibold">{type.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{type.description}</p>
                  <ul className="mt-4 space-y-1.5">
                    {type.benefits.map((b) => (
                      <li key={b} className="flex items-center text-sm text-muted-foreground">
                        <CheckCircle className="mr-2 h-3.5 w-3.5 text-primary shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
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
              <div className="rounded-2xl bg-avoca-50 p-8 lg:p-12">
                <Handshake className="h-12 w-12 text-primary" />
                <h2 className="mt-6 text-2xl font-bold">Why Partner with AvocaFresh?</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  We&apos;re more than a supplier — we&apos;re a growth partner. Our vertically integrated
                  operation means consistent quality, reliable supply, and transparent communication
                  at every stage.
                </p>
                <ul className="mt-6 space-y-3">
                  {partnerBenefits.map((b) => (
                    <li key={b} className="flex items-center text-sm text-muted-foreground">
                      <CheckCircle className="mr-2 h-4 w-4 text-primary shrink-0" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-3xl font-bold">Global Reach</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Our avocados are currently exported to 15+ countries across Europe, the Middle East,
                and Asia. We&apos;re actively expanding our partner network to reach new markets.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-background border p-4 text-center">
                  <div className="text-2xl font-bold text-primary">15+</div>
                  <p className="text-sm text-muted-foreground">Countries</p>
                </div>
                <div className="rounded-xl bg-background border p-4 text-center">
                  <div className="text-2xl font-bold text-primary">50+</div>
                  <p className="text-sm text-muted-foreground">Active Partners</p>
                </div>
                <div className="rounded-xl bg-background border p-4 text-center">
                  <div className="text-2xl font-bold text-primary">3</div>
                  <p className="text-sm text-muted-foreground">Continents</p>
                </div>
                <div className="rounded-xl bg-background border p-4 text-center">
                  <div className="text-2xl font-bold text-primary">98%</div>
                  <p className="text-sm text-muted-foreground">Retention Rate</p>
                </div>
              </div>
              <div className="mt-8">
                <Button asChild size="lg">
                  <Link to="/partners/apply">
                    Start a Partnership <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold">Ready to Grow Together?</h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              Whether you&apos;re looking to distribute, retail, or process avocados,
              we&apos;d love to discuss a partnership.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/partners/apply">
                  Get in Touch <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/request-product">Request Product</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
