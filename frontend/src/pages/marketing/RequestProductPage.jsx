import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Send, Loader2, CheckCircle, Truck, Shield, Globe, ArrowRight, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import FadeIn from '../../components/motion/FadeIn';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { productRequestSchema } from '../../validations/schemas';
import { PRODUCE_TYPES, CUSTOMER_TYPES } from '../../constants';

const units = ['KG', 'MT', 'Box'];

const guarantees = [
  { icon: Shield, title: 'Quality Guaranteed', description: 'Every shipment meets international food safety standards' },
  { icon: Truck, title: 'Reliable Delivery', description: 'On-time delivery with full cold chain management' },
  { icon: Globe, title: 'Global Export', description: 'We ship to 15+ countries across 3 continents' },
];

export default function RequestProductPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productRequestSchema),
    defaultValues: {
      customerType: 'WHOLESALE',
    },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError(null);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
      const response = await fetch(`${API_BASE_URL}/product-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(Object.fromEntries(Object.entries({ ...data, quantity: Number(data.quantity) }).filter(([, value]) => value !== '' && value !== undefined))),
      });
      const result = await response.json();
      if (result.success) {
        toast.success('Request submitted successfully! Our team will contact you within 24 hours.');
        setSubmitted(true);
        reset();
      } else {
        setError(result.error?.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Unable to connect to server. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-avoca-50 to-background py-20 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <FadeIn>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Request <span className="text-primary">Product</span>
              </h1>
            </FadeIn>
            <FadeIn delay={0.1}>
              <p className="mt-6 text-lg text-muted-foreground">
                Submit your product requirements and our team will get back to you
                within 24 hours with a tailored quote.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <FadeIn>
                <Card>
                  <CardContent className="pt-6">
                    {submitted ? (
                      <div className="flex flex-col items-center py-16 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                          <CheckCircle className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="mt-6 text-2xl font-bold">Request Submitted!</h3>
                        <p className="mt-3 max-w-md text-muted-foreground">
                          Thank you for your interest in AvocaFresh. Our sales team will review
                          your request and contact you within 24 hours.
                        </p>

                        <div className="mt-8 w-full max-w-sm space-y-3">
                          <Button asChild className="w-full gap-2">
                            <Link to="/register">
                              <UserPlus className="h-4 w-4" />
                              Create Account to Track Your Request
                              <ArrowRight className="h-4 w-4" />
                            </Link>
                          </Button>
                          <p className="text-center text-xs text-muted-foreground">
                            Track request status, view history, and manage orders from your dashboard.
                          </p>
                        </div>

                        <Button onClick={() => setSubmitted(false)} variant="ghost" className="mt-6">
                          Submit Another Request
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                          <h2 className="text-lg font-semibold">Contact Information</h2>
                          <p className="text-sm text-muted-foreground">Tell us about yourself and your company.</p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium">Company Name *</label>
                            <Input {...register('company')} placeholder="Your company name" className="mt-1.5" />
                            {errors.company && <p className="mt-1 text-xs text-destructive">{errors.company.message}</p>}
                          </div>
                          <div>
                            <label className="text-sm font-medium">Contact Name *</label>
                            <Input {...register('contactName')} placeholder="Full name" className="mt-1.5" />
                            {errors.contactName && <p className="mt-1 text-xs text-destructive">{errors.contactName.message}</p>}
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium">Email *</label>
                            <Input {...register('email')} type="email" placeholder="you@company.com" className="mt-1.5" />
                            {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
                          </div>
                          <div>
                            <label className="text-sm font-medium">Phone</label>
                            <Input {...register('phone')} placeholder="+1 234 567 8900" className="mt-1.5" />
                            {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
                          </div>
                        </div>

                        <div className="border-t pt-6">
                          <h2 className="text-lg font-semibold">Product Requirements</h2>
                          <p className="text-sm text-muted-foreground">Specify what you need.</p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium">Produce Type *</label>
                            <select
                              {...register('produceType')}
                              className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            >
                              <option value="">Select variety</option>
                              {PRODUCE_TYPES.map((p) => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                              ))}
                            </select>
                            {errors.produceType && <p className="mt-1 text-xs text-destructive">{errors.produceType.message}</p>}
                          </div>
                          <div>
                            <label className="text-sm font-medium">Customer Type *</label>
                            <select
                              {...register('customerType')}
                              className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            >
                              {CUSTOMER_TYPES.map((c) => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                              ))}
                            </select>
                            {errors.customerType && <p className="mt-1 text-xs text-destructive">{errors.customerType.message}</p>}
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium">Quantity *</label>
                            <Input {...register('quantity')} type="number" min="1" placeholder="e.g. 5000" className="mt-1.5" />
                            {errors.quantity && <p className="mt-1 text-xs text-destructive">{errors.quantity.message}</p>}
                          </div>
                          <div>
                            <label className="text-sm font-medium">Unit *</label>
                            <select
                              {...register('unit')}
                              className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                            >
                              <option value="">Select unit</option>
                              {units.map((u) => (
                                <option key={u} value={u}>{u}</option>
                              ))}
                            </select>
                            {errors.unit && <p className="mt-1 text-xs text-destructive">{errors.unit.message}</p>}
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-medium">Preferred Delivery Date</label>
                          <Input {...register('deliveryDate')} type="date" className="mt-1.5" />
                          {errors.deliveryDate && <p className="mt-1 text-xs text-destructive">{errors.deliveryDate.message}</p>}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div><label className="text-sm font-medium">Packaging preference</label><Input {...register('packagingPreference')} maxLength={200} placeholder="e.g. 4 kg cartons" className="mt-1.5" />{errors.packagingPreference && <p className="mt-1 text-xs text-destructive">{errors.packagingPreference.message}</p>}</div>
                          <div><label className="text-sm font-medium">Purpose</label><Input {...register('purpose')} maxLength={500} placeholder="e.g. retail distribution" className="mt-1.5" />{errors.purpose && <p className="mt-1 text-xs text-destructive">{errors.purpose.message}</p>}</div>
                        </div>

                        <div>
                          <label className="text-sm font-medium">Additional Notes</label>
                          <Textarea
                            {...register('notes')}
                            placeholder="Any specific requirements, certifications needed, packaging preferences..."
                            rows={4}
                            className="mt-1.5"
                          />
                          {errors.notes && <p className="mt-1 text-xs text-destructive">{errors.notes.message}</p>}
                        </div>

                        {error && (
                          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                            {error}
                          </div>
                        )}

                        <Button type="submit" disabled={submitting} size="lg" className="w-full">
                          {submitting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="mr-2 h-4 w-4" />
                          )}
                          Submit Request
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              </FadeIn>
            </div>

            <div className="space-y-6">
              <FadeIn delay={0.2}>
                <Card className="border-avoca-100 bg-avoca-50/50">
                  <CardContent className="pt-6">
                    <h3 className="font-semibold">What happens next?</h3>
                    <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
                      <li className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span>
                        <span>Our sales team reviews your request within 24 hours</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">2</span>
                        <span>We prepare a tailored quote with pricing and delivery options</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">3</span>
                        <span>Once confirmed, we schedule harvest and logistics</span>
                      </li>
                      <li className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">4</span>
                        <span>You receive request status and follow-up updates</span>
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              </FadeIn>

              {guarantees.map((g, i) => (
                <FadeIn key={g.title} delay={0.3 + i * 0.1}>
                  <Card>
                    <CardContent className="flex items-start gap-4 pt-6">
                      <g.icon className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">{g.title}</p>
                        <p className="text-sm text-muted-foreground">{g.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
