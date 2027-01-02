import ScrollProgress from '../../components/ScrollProgress';
import Hero from './Hero';
import Ecosystem from './Ecosystem';
import Journey from './Journey';
import CentralControl from './CentralControl';
import AIFleet from './AIFleet';
import Footer from './Footer';

const Landing = () => {
  return (
    <div className="bg-surface text-ink overflow-x-clip">
      <ScrollProgress />
      <Hero />
      <Ecosystem />
      <Journey />
      <CentralControl />
      <AIFleet />
      <Footer />
    </div>
  );
};

export default Landing;
