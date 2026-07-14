import { useLocation, Outlet } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import Navbar from '../components/marketing/Navbar';
import Footer from '../components/marketing/Footer';

export default function AuthLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <m.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="flex-1"
          >
            <Outlet />
          </m.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
