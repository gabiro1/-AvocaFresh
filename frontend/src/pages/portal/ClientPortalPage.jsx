import { Link } from 'react-router-dom';
import { ShoppingCart, FileText, Handshake, Mail, ArrowRight, User, Package, CheckCircle } from 'lucide-react';
import FadeIn from '../../components/motion/FadeIn';
import StaggerContainer from '../../components/motion/StaggerContainer';
import { Card, CardContent } from '../../components/ui/card';
import { useAuth } from '../../hooks/useAuth';

const services = [
  {
    icon: ShoppingCart,
    title: 'Request Product',
    description: 'Browse our avocado varieties and submit a product request. Our team will respond within 24 hours.',
    to: '/request-product',
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    icon: FileText,
    title: 'Track Requests',
    description: 'View the status of your submitted product requests and manage your order history.',
    to: '/account/requests',
    color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  },
  {
    icon: Handshake,
    title: 'Partnerships',
    description: 'Interested in distributing or processing AvocaFresh avocados? Explore partnership opportunities.',
    to: '/partners',
    color: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400',
  },
  {
    icon: Mail,
    title: 'Contact Sales',
    description: 'Have questions? Get in touch with our sales team for personalized assistance.',
    to: '/contact',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
];

const quickActions = [
  { label: 'Hass Avocados', to: '/produce' },
  { label: 'Our Technology', to: '/technology' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Our Impact', to: '/impact' },
];

export default function ClientPortalPage() {
  const { user } = useAuth();

  return (
    <div>
      <section className="border-b bg-gradient-to-b from-avoca-50 to-background py-12">
        <div className="container">
          <FadeIn>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?'}
              </div>
              <div>
                <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0] || 'there'}</h1>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          <FadeIn>
            <h2 className="text-xl font-semibold">What would you like to do?</h2>
          </FadeIn>

          <StaggerContainer className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link key={service.title} to={service.to}>
                <Card className="h-full transition-all hover:shadow-md hover:border-primary/30">
                  <CardContent className="pt-6">
                    <div className={`inline-flex rounded-lg p-2 ${service.color}`}>
                      <service.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 font-semibold">{service.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                    <div className="mt-4 flex items-center text-sm font-medium text-primary">
                      Get Started <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-t bg-muted/30 py-12">
        <div className="container">
          <FadeIn>
            <h2 className="text-xl font-semibold">Quick Links</h2>
          </FadeIn>
          <StaggerContainer className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => (
              <Link key={action.label} to={action.to}>
                <div className="flex items-center justify-between rounded-lg border bg-background p-4 transition-colors hover:border-primary/30">
                  <span className="text-sm font-medium">{action.label}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          <FadeIn>
            <h2 className="text-xl font-semibold">Your Account</h2>
          </FadeIn>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <User className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Profile</p>
                  <p className="text-sm text-muted-foreground">Manage your account details</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Orders</p>
                  <p className="text-sm text-muted-foreground">View your order history</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <CheckCircle className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">Status</p>
                  <p className="text-sm text-muted-foreground">Track active requests</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
