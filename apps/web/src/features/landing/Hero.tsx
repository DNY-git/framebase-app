import { ArrowRight, CircleArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectPreview } from './ProjectPreview';
import { ConstructionScene } from './ConstructionScene';

export function Hero() {
  return (
    <section data-purpose="hero-section" className="blueprint-grid">
      <header className="hero-copy">
        <h1 className="serif-display">
          Your entire construction project.
          <em>One powerful workspace.</em>
        </h1>
        <p>Plan projects, track spending, and coordinate crews, materials, and equipment from one place.</p>
        <nav aria-label="Get started">
          <Link to="/register">
            Get started free <ArrowRight size={17} />
          </Link>
          <a href="#preview">
            <CircleArrowDown size={17} /> Explore dashboard
          </a>
        </nav>
      </header>
      <section className="dashboard-stage" aria-label="Product preview">
        <ConstructionScene />
        <ProjectPreview />
      </section>
    </section>
  );
}
