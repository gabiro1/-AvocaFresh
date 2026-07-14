import { Link } from 'react-router-dom';
import { Cpu, BarChart3, Thermometer, Truck, Smartphone, Database, Shield, ArrowRight } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const technologies = [
  {
    icon: Cpu,
    title: 'IoT Farm Monitoring',
    description: 'Solar-powered sensors in partner farms track soil moisture, temperature, humidity, and nutrient levels in real time. Data is transmitted via LoRaWAN networks to our central platform.',
    details: ['Soil moisture tracking', 'Temperature monitoring', 'Automated alerts', 'Remote access'],
  },
  {
    icon: BarChart3,
    title: 'Predictive Analytics',
    description: 'Machine learning models analyze historical yield data, weather patterns, and market trends to optimize harvest timing and predict demand across our export markets.',
    details: ['Yield prediction', 'Demand forecasting', 'Weather integration', 'Market analysis'],
  },
  {
    icon: Thermometer,
    title: 'Cold Chain Management',
    description: 'End-to-end temperature monitoring from farm gate to port. Our cold storage facilities maintain precise conditions to maximize shelf life and quality.',
    details: ['2-4°C storage', 'Real-time tracking', 'Quality preservation', 'Automated logging'],
  },
  {
    icon: Database,
    title: 'Blockchain Traceability',
    description: 'Every avocado is traceable from seed to shelf. Our blockchain-based system provides immutable records of origin, handling, and certifications.',
    details: ['Farm-to-fork tracking', 'Certification verification', 'QR code labeling', 'Transparent supply chain'],
  },
  {
    icon: Smartphone,
    title: 'Farmer Mobile App',
    description: 'Our proprietary mobile application connects farmers directly with our team. They can log harvests, access market prices, request support, and track payments.',
    details: ['Harvest logging', 'Market price access', 'Payment tracking', 'Support requests'],
  },
  {
    icon: Truck,
    title: 'Logistics Optimization',
    description: 'AI-powered route planning and load optimization reduce transit times and carbon footprint. Real-time GPS tracking provides visibility at every stage.',
    details: ['Route optimization', 'Load planning', 'GPS tracking', 'Carbon footprint reduction'],
  },
];

const certifications = [
  { name: 'GlobalG.A.P.', description: 'Good Agricultural Practices' },
  { name: 'HACCP', description: 'Hazard Analysis Critical Control Points' },
  { name: 'ISO 22000', description: 'Food Safety Management' },
  { name: 'Fair Trade', description: 'Ethical sourcing standards' },
];

export default function TechnologyPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Our <span className="text-primary">Technology</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Leveraging cutting-edge agricultural technology to optimize production,
                ensure quality, and deliver transparency across the entire supply chain.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {technologies.map((tech) => (
              <Card key={tech.title} className="border-avoca-100 bg-avoca-50/30">
                <CardContent className="pt-6">
                  <tech.icon className="h-10 w-10 text-primary" />
                  <h3 className="mt-4 text-lg font-semibold">{tech.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {tech.description}
                  </p>
                  <ul className="mt-4 space-y-1">
                    {tech.details.map((detail) => (
                      <li key={detail} className="flex items-center text-sm text-muted-foreground">
                        <div className="mr-2 h-1.5 w-1.5 rounded-full bg-primary" />
                        {detail}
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
          <div className="mx-auto max-w-2xl text-center">
            <FadeIn>
              <h2 className="text-3xl font-bold">Quality & Certifications</h2>
              <p className="mt-3 text-muted-foreground">
                Our technology supports internationally recognized standards for food safety and quality.
              </p>
            </FadeIn>
          </div>
          <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((cert) => (
              <Card key={cert.name} className="text-center">
                <CardContent className="pt-6">
                  <Shield className="mx-auto h-10 w-10 text-primary" />
                  <h3 className="mt-4 font-semibold">{cert.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{cert.description}</p>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <FadeIn>
              <div className="rounded-2xl bg-avoca-50 p-8 lg:p-12">
                <h2 className="text-2xl font-bold">Technology by Numbers</h2>
                <div className="mt-8 grid grid-cols-2 gap-6">
                  <div>
                    <div className="text-3xl font-bold text-primary">500+</div>
                    <p className="mt-1 text-sm text-muted-foreground">IoT Sensors Deployed</p>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-primary">24/7</div>
                    <p className="mt-1 text-sm text-muted-foreground">Real-time Monitoring</p>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-primary">99.5%</div>
                    <p className="mt-1 text-sm text-muted-foreground">Cold Chain Integrity</p>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-primary">100%</div>
                    <p className="mt-1 text-sm text-muted-foreground">Traceable Supply Chain</p>
                  </div>
                </div>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-3xl font-bold">Built for the Future</h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Our technology platform is designed to scale with Rwanda&apos;s growing avocado industry.
                As more farmers join our network, our systems automatically adapt — processing more data,
                optimizing more routes, and delivering better insights.
              </p>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                We invest heavily in R&D, with a dedicated team working on next-generation solutions
                including drone-based orchard mapping, AI-powered ripeness detection, and carbon
                offset tracking for climate-conscious buyers.
              </p>
              <div className="mt-8">
                <Button asChild size="lg">
                  <Link to="/request-product">
                    Request Our Products <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
