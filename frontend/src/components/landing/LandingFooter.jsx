import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function LandingFooter() {
  return (
    <footer className="bg-forest-900 py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <span className="text-xs font-bold text-white">AF</span>
              </div>
              <span className="font-display text-lg font-bold text-white">AvocaFresh</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/40">
              Rwanda-born post-harvest technology. Natural avocado-based coating
              designed to help fresh produce stay market-ready longer.
            </p>
          </div>

          {/* Technology */}
          <div>
            <h4 className="mb-4 text-xs font-medium uppercase tracking-wider text-white/60">Technology</h4>
            <ul className="space-y-2.5">
              <li><Link to="/technology" className="text-sm text-white/40 transition-colors hover:text-white/80">Technology</Link></li>
              <li><Link to="/how-it-works" className="text-sm text-white/40 transition-colors hover:text-white/80">How It Works</Link></li>
              <li><Link to="/produce" className="text-sm text-white/40 transition-colors hover:text-white/80">Produce</Link></li>
              <li><Link to="/impact" className="text-sm text-white/40 transition-colors hover:text-white/80">Impact</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-4 text-xs font-medium uppercase tracking-wider text-white/60">Company</h4>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="text-sm text-white/40 transition-colors hover:text-white/80">About</Link></li>
              <li><Link to="/partners" className="text-sm text-white/40 transition-colors hover:text-white/80">Partners</Link></li>
              <li><Link to="/contact" className="text-sm text-white/40 transition-colors hover:text-white/80">Contact</Link></li>
            </ul>
          </div>

          {/* CTA */}
          <div>
            <h4 className="mb-4 text-xs font-medium uppercase tracking-wider text-white/60">Get started</h4>
            <Link
              to="/request-product"
              className="group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/80 transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-white"
            >
              Request AvocaFresh
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 md:flex-row">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} AvocaFresh Coating Ltd. All rights reserved.
          </p>
          <p className="text-xs text-white/30">
            Rwanda
          </p>
        </div>
      </div>
    </footer>
  );
}
