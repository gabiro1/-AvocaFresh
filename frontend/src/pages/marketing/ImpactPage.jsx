import { Link } from 'react-router-dom';
import { TrendingUp, Users, GraduationCap, TreePine, Heart, ArrowRight, Sprout, Home } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

const impactStats = [
  { icon: Users, value: '5,000+', label: 'Farmers Supported' },
  { icon: TrendingUp, value: '340%', label: 'Avg. Income Increase' },
  { icon: GraduationCap, value: '1,200+', label: 'Students Supported' },
  { icon: TreePine, value: '50,000+', label: 'Trees Planted' },
  { icon: Home, value: '200+', label: 'Communities Reached' },
  { icon: Heart, value: '$2.5M+', label: 'Community Investment' },
];

const programs = [
  {
    icon: Sprout,
    title: 'Farmer Training Program',
    description: 'Comprehensive training in modern avocado farming techniques, post-harvest handling, and sustainable land management. Over 2,000 farmers have graduated from our program.',
    impact: '2,000+ farmers trained since 2019',
  },
  {
    icon: GraduationCap,
    title: 'Education Initiative',
    description: 'Scholarships and school supplies for children in farming communities. We believe education is the foundation for breaking the cycle of rural poverty.',
    impact: '1,200+ students supported annually',
  },
  {
    icon: TreePine,
    title: 'Reforestation Project',
    description: 'Tree-planting drives in partnership with local communities. We aim to plant 100,000 indigenous and fruit trees by 2026 to combat deforestation.',
    impact: '50,000+ trees planted to date',
  },
  {
    icon: Heart,
    title: 'Healthcare Access',
    description: 'Mobile health clinics visiting farming communities quarterly. Basic health screenings, maternal care, and health education for families in remote areas.',
    impact: '5,000+ clinic visits per year',
  },
];

const testimonials = [
  {
    quote: 'Since joining AvocaFresh, my income has tripled. I was able to send my children to secondary school and build a permanent house for my family.',
    author: 'Jean-Pierre Habimana',
    role: 'Farmer, Northern Province',
  },
  {
    quote: 'The training program changed everything. I learned modern pruning techniques that doubled my yield. Now I mentor other farmers in my cooperative.',
    author: 'Marie Claire Uwimana',
    role: 'Lead Farmer, Western Province',
  },
  {
    quote: 'AvocaFresh doesn\'t just buy our avocados — they invest in our futures. The healthcare clinic saved my daughter\'s life when she had malaria.',
    author: 'Emmanuel Niyonzima',
    role: 'Farmer, Southern Province',
  },
];

export default function ImpactPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Our <span className="text-primary">Impact</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Creating lasting positive change for Rwandan farmers, their families,
                and communities through sustainable business practices.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {impactStats.map((stat) => (
              <Card key={stat.label} className="border-avoca-100 bg-avoca-50/50">
                <CardContent className="flex items-center gap-4 pt-6">
                  <stat.icon className="h-10 w-10 text-primary" />
                  <div>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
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
              <h2 className="text-3xl font-bold">Our Programs</h2>
              <p className="mt-3 text-muted-foreground">
                Targeted initiatives addressing the most pressing needs in farming communities.
              </p>
            </FadeIn>
          </div>
          <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-2">
            {programs.map((program) => (
              <Card key={program.title}>
                <CardContent className="pt-6">
                  <program.icon className="h-8 w-8 text-primary" />
                  <h3 className="mt-4 text-lg font-semibold">{program.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    {program.description}
                  </p>
                  <p className="mt-3 text-sm font-medium text-primary">{program.impact}</p>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <FadeIn>
            <h2 className="text-center text-3xl font-bold">Stories from the Field</h2>
          </FadeIn>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col pt-6">
                    <p className="flex-1 text-sm italic text-muted-foreground leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="mt-4 border-t pt-4">
                      <p className="font-medium">{t.author}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t bg-avoca-50 py-20">
        <div className="container text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold">Be Part of the Change</h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              Every avocado you purchase helps support these programs. Partner with us
              to make a difference while getting the finest avocados.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg">
                <Link to="/request-product">
                  Request Product <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/partners">Become a Partner</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
