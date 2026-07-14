import { m } from 'framer-motion';
import HeroSection from '../../components/landing/HeroSection';
import ImpactMarquee from '../../components/landing/ImpactMarquee';
import PostHarvestProblem from '../../components/landing/PostHarvestProblem';
import TechnologyBento from '../../components/landing/TechnologyBento';
import ProcessSystem from '../../components/landing/ProcessSystem';
import ProduceStory from '../../components/landing/ProduceStory';
import BarrierVisualization from '../../components/landing/BarrierVisualization';
import CircularEconomy from '../../components/landing/CircularEconomy';
import ImpactStory from '../../components/landing/ImpactStory';
import CustomerSegments from '../../components/landing/CustomerSegments';
import FinalCTA from '../../components/landing/FinalCTA';
import LandingFooter from '../../components/landing/LandingFooter';

function ScrollSection({ children }) {
  return (
    <m.div
      initial={{ opacity: 0, y: 36, scale: 0.992 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08, margin: '0px 0px -70px 0px' }}
      transition={{
        opacity: { duration: 0.65, ease: 'easeOut' },
        y: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
        scale: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      {children}
    </m.div>
  );
}

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <ImpactMarquee />
      <ScrollSection><PostHarvestProblem /></ScrollSection>
      <ScrollSection><TechnologyBento /></ScrollSection>
      <ScrollSection><ProcessSystem /></ScrollSection>
      <ScrollSection><ProduceStory /></ScrollSection>
      <ScrollSection><BarrierVisualization /></ScrollSection>
      <ScrollSection><CircularEconomy /></ScrollSection>
      <ScrollSection><ImpactStory /></ScrollSection>
      <ScrollSection><CustomerSegments /></ScrollSection>
      <ScrollSection><FinalCTA /></ScrollSection>
      <LandingFooter />
    </div>
  );
}
