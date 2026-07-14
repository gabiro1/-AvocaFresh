import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-lg font-bold text-primary">AvocaFresh</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Rwanda&apos;s premium avocado export company. From orchard to global market.
            </p>
          </div>

          <div>
            <h4 className="font-semibold">Company</h4>
            <ul className="mt-2 space-y-1">
              <li><Link to="/about" className="text-sm text-muted-foreground hover:text-primary">About</Link></li>
              <li><Link to="/impact" className="text-sm text-muted-foreground hover:text-primary">Impact</Link></li>
              <li><Link to="/partners" className="text-sm text-muted-foreground hover:text-primary">Partners</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Services</h4>
            <ul className="mt-2 space-y-1">
              <li><Link to="/technology" className="text-sm text-muted-foreground hover:text-primary">Technology</Link></li>
              <li><Link to="/produce" className="text-sm text-muted-foreground hover:text-primary">Produce</Link></li>
              <li><Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-primary">How It Works</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Contact</h4>
            <ul className="mt-2 space-y-1">
              <li><Link to="/contact" className="text-sm text-muted-foreground hover:text-primary">Get in Touch</Link></li>
              <li><Link to="/request-product" className="text-sm text-muted-foreground hover:text-primary">Request Product</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} AvocaFresh. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
