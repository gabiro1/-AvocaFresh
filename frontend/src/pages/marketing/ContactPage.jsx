import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';

const contactInfo = [
  {
    icon: Mail,
    title: 'Email Us',
    details: ['info@avocafresh.com', 'sales@avocafresh.com'],
    description: 'We respond within 24 hours',
  },
  {
    icon: Phone,
    title: 'Call Us',
    details: ['+250 788 123 456', '+250 788 789 012'],
    description: 'Mon - Fri, 8am - 6pm CAT',
  },
  {
    icon: MapPin,
    title: 'Visit Us',
    details: ['KG 7 Ave, Kimironko', 'Kigali, Rwanda'],
    description: 'Headquarters & Processing Facility',
  },
  {
    icon: Clock,
    title: 'Business Hours',
    details: ['Monday - Friday: 8am - 6pm', 'Saturday: 9am - 1pm'],
    description: 'Closed on Sundays & Holidays',
  },
];

export default function ContactPage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Contact <span className="text-primary">Us</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Get in touch with our team for inquiries, partnerships, or product requests.
                We&apos;re here to help.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <FadeIn>
                <h2 className="text-2xl font-bold">Get in Touch</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Fill out the form and our team will get back to you within 24 hours.
                </p>
              </FadeIn>
              <div className="mt-8 space-y-4">
                {contactInfo.map((info) => (
                  <FadeIn key={info.title}>
                    <div className="flex gap-4">
                      <info.icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="font-medium">{info.title}</p>
                        {info.details.map((d) => (
                          <p key={d} className="text-sm text-muted-foreground">{d}</p>
                        ))}
                        <p className="mt-1 text-xs text-muted-foreground">{info.description}</p>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>

            <FadeIn delay={0.1} className="lg:col-span-3">
              <Card>
                <CardContent className="pt-6">
                  <h2 className="text-xl font-semibold">Choose the right channel</h2><p className="mt-2 text-sm text-muted-foreground">Email or call using the published details on this page. Partnership inquiries can be recorded securely through our application form.</p><Button asChild className="mt-6"><Link to="/partners/apply">Submit a partnership inquiry</Link></Button>
                </CardContent>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
