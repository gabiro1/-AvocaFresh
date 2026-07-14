import { Link } from 'react-router-dom';
import { Sprout, Scan, Package, Truck, Globe, ArrowRight, CheckCircle } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const steps = [
  {
    icon: Sprout,
    step: '01',
    title: 'Sourcing',
    description: 'We partner with 200+ farming cooperatives across Rwanda\'s Western and Southern provinces. Our agronomy team works with farmers year-round to ensure optimal growing conditions, sustainable practices, and timely harvests.',
    highlights: ['Direct farmer partnerships', 'Sustainable farming practices', 'Year-round agronomy support', 'Fair pricing guaranteed'],
  },
  {
    icon: Scan,
    step: '02',
    title: 'Quality Control',
    description: 'Every batch undergoes rigorous quality testing at our state-of-the-art facility. We check for ripeness, size, color, blemish count, and Brix levels. Only avocados meeting our strict standards proceed to packaging.',
    highlights: ['4-stage quality inspection', 'Lab-tested for food safety', 'Size and grade classification', 'Blockchain traceability'],
  },
  {
    icon: Package,
    step: '03',
    title: 'Processing & Packaging',
    description: 'Avocados are carefully washed, sorted, and packed in our GlobalG.A.P. certified facility. Custom packaging options include retail-ready, food service, and bulk configurations tailored to each market.',
    highlights: ['Certified processing facility', 'Custom packaging solutions', 'Temperature-controlled environment', 'Export-ready labeling'],
  },
  {
    icon: Truck,
    step: '04',
    title: 'Cold Chain & Logistics',
    description: 'Our integrated cold chain maintains 2-4°C from facility to port. GPS-tracked reefers ensure real-time visibility, while our logistics team optimizes routes for fastest transit times.',
    highlights: ['2-4°C temperature control', 'GPS-tracked shipments', 'Optimized routing', 'Real-time status updates'],
  },
  {
    icon: Globe,
    step: '05',
    title: 'Global Delivery',
    description: 'We export to 15+ countries across Europe, the Middle East, and Asia. Our dedicated trade team handles customs documentation, phytosanitary certificates, and market-specific compliance requirements.',
    highlights: ['15+ export destinations', 'Full documentation support', 'Phytosanitary compliance', 'Door-to-port delivery'],
  },
];

const faqs = [
  {
    question: 'What is the minimum order quantity?',
    answer: 'Our standard minimum order is one 40-foot reefer container, approximately 20 metric tons. For initial orders or market testing, we offer smaller quantities upon request.',
  },
  {
    question: 'How long does the process take from order to delivery?',
    answer: 'Typically 7-14 days from harvest to port delivery, depending on the destination. We coordinate harvest timing with your order schedule to ensure optimal freshness.',
  },
  {
    question: 'What certifications do your avocados carry?',
    answer: 'Our facility holds GlobalG.A.P., HACCP, and ISO 22000 certifications. Individual batches can be certified Organic, Fair Trade, or Rainforest Alliance upon request.',
  },
  {
    question: 'Can I trace my avocados back to the farm?',
    answer: 'Yes. Every box includes a QR code linking to its full traceability record — farm location, harvest date, quality test results, and handling history.',
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                How It <span className="text-primary">Works</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                From orchard to your market — a seamless, transparent process designed
                for quality and reliability at every step.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="space-y-12">
            {steps.map((step, i) => (
              <FadeIn key={step.step} delay={i * 0.05}>
                <div className={`grid gap-8 lg:grid-cols-2 lg:items-center ${i % 2 === 1 ? 'lg:direction-rtl' : ''}`}>
                  <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        {step.step}
                      </div>
                      <step.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h2 className="mt-4 text-2xl font-bold">{step.title}</h2>
                    <p className="mt-3 text-muted-foreground leading-relaxed">{step.description}</p>
                    <ul className="mt-4 space-y-2">
                      {step.highlights.map((h) => (
                        <li key={h} className="flex items-center text-sm text-muted-foreground">
                          <CheckCircle className="mr-2 h-4 w-4 text-primary shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="rounded-2xl bg-avoca-50 p-8 flex items-center justify-center">
                      <step.icon className="h-24 w-24 text-primary/30" />
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <FadeIn>
              <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            </FadeIn>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {faqs.map((faq, i) => (
              <FadeIn key={i} delay={i * 0.05}>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold">{faq.question}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              Request a product sample or discuss your requirements with our team.
              We respond within 24 hours.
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
