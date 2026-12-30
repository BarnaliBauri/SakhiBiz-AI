
import { Link } from "react-router-dom";

const heroImage =
  "https://media.istockphoto.com/id/2245929541/photo/indian-rural-woman-using-sewing-machine-at-home.jpg?s=2048x2048&w=is&k=20&c=dH3TeHDfgWgD07OxqRXNql-vF244PWqAaXAnPPUtR-g=";

const artisanImage =
  "https://media.istockphoto.com/id/1362713893/photo/couple-making-clay-pot-on-spinning-wheel.jpg?s=2048x2048&w=is&k=20&c=HaHyTfy_j_NUryKiFDCyk-NMUyhqUb2netRsLmdGS-U=";

const businessImage =
  "https://images.pexels.com/photos/31336022/pexels-photo-31336022.jpeg";

function Welcome() {
  return (
    <main className="site">
      <nav className="site-nav">
        <Link to="/" className="site-logo">
          <span className="logo-mark">S</span>
          <span>SakhiBiz<span className="logo-ai"> AI</span></span>
        </Link>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/signup" className="nav-cta">Get started <span>↗</span></Link>
        </div>
      </nav>

      <section className="hero" id="about">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            BUILT FOR WOMEN WHO BUILD BUSINESSES
          </div>

          <h1>
            Your hard work deserves
            <span> a smarter way to grow.</span>
          </h1>

          <p className="hero-description">
            From the first sale to the next big milestone, SakhiBiz AI
            helps women entrepreneurs manage money, understand their
            business and discover new opportunities — all in one place.
          </p>

          <div className="hero-actions">
            <Link to="/signup" className="primary-cta">
              Start your journey <span>→</span>
            </Link>
            <Link to="/login" className="text-cta">
              I already have an account
            </Link>
          </div>

          <div className="hero-trust">
            <div className="trust-icon">✳</div>
            <div>
              <strong>Your business. Your decisions.</strong>
              <span>Simple tools. Clear insights. More confidence.</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-photo-wrap">
            <img src={heroImage} alt="Indian woman entrepreneur in her boutique" />
            <div className="photo-label">
              <span className="photo-label-icon">✳</span>
              <div>
                <strong>Made for your journey</strong>
                <span>Every business begins somewhere.</span>
              </div>
            </div>
          </div>

          <div className="floating-note">
            <span className="note-icon">↗</span>
            <div>
              <strong>Grow with clarity</strong>
              <span>Know your numbers. Plan your next step.</span>
            </div>
          </div>

          <div className="hero-decoration">S</div>
        </div>
      </section>

      <section className="audience-strip">
        <span>FOR THE WOMEN WHO MAKE IT HAPPEN</span>
        <div>
          <span>Home businesses</span>
          <i />
          <span>Local shops</span>
          <i />
          <span>Artisans & makers</span>
          <i />
          <span>Self-help groups</span>
          <i />
          <span>Growing ventures</span>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-kicker">YOUR BUSINESS, IN YOUR HANDS</span>
          <h2>Everything you need to move<br />from managing to growing.</h2>
          <p>
            Running a business is already a big job. Your business tools
            should make life easier, not more complicated.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card feature-plum">
            <div className="feature-icon">◉</div>
            <span className="feature-number">01 / RECORD</span>
            <h3>Your sales, without the paperwork.</h3>
            <p>
              Speak or type your daily sales and expenses. Let AI understand
              your words and help organise your business records.
            </p>
            <span className="feature-arrow">↗</span>
          </article>

          <article className="feature-card feature-cream">
            <div className="feature-icon">▥</div>
            <span className="feature-number">02 / UNDERSTAND</span>
            <h3>Make sense of your numbers.</h3>
            <p>
              See your sales, recorded expenses and business trends through
              simple dashboards and clear visual reports.
            </p>
            <span className="feature-arrow">↗</span>
          </article>

          <article className="feature-card feature-rose">
            <div className="feature-icon">✳</div>
            <span className="feature-number">03 / GROW</span>
            <h3>A little guidance goes a long way.</h3>
            <p>
              Get practical AI-powered suggestions based on your recorded
              business activity and goals.
            </p>
            <span className="feature-arrow">↗</span>
          </article>

          <article className="feature-card feature-green">
            <div className="feature-icon">◇</div>
            <span className="feature-number">04 / GET READY</span>
            <h3>Be ready for your next opportunity.</h3>
            <p>
              Build a business readiness report and explore useful
              schemes and support resources.
            </p>
            <span className="feature-arrow">↗</span>
          </article>
        </div>
      </section>

      <section className="story-section">
        <div className="story-image">
          <img src={artisanImage} alt="Woman artisan working in her small business" />
          <div className="story-image-caption">
            <span>Every skill has the potential to become a livelihood.</span>
          </div>
        </div>

        <div className="story-copy">
          <span className="section-kicker">MORE THAN BUSINESS SOFTWARE</span>
          <h2>Big ambitions don't need a big office.</h2>
          <p>
            Whether you stitch garments at home, sell handmade products,
            run a neighbourhood shop or lead a self-help group, your work
            deserves the right support.
          </p>
          <p>
            SakhiBiz AI brings everyday business management and AI assistance
            into one approachable space — designed to make business
            information easier to understand and act on.
          </p>
          <Link to="/signup" className="story-link">
            Take the first step <span>→</span>
          </Link>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-kicker">SIMPLE BY DESIGN</span>
          <h2>Your business journey,<br />one step at a time.</h2>
        </div>

        <div className="steps-grid">
          <div className="step">
            <span>01</span>
            <h3>Set up your business</h3>
            <p>Create your account and tell us a little about what you do.</p>
          </div>
          <div className="step">
            <span>02</span>
            <h3>Record your activity</h3>
            <p>Add sales and expenses using simple text or voice input.</p>
          </div>
          <div className="step">
            <span>03</span>
            <h3>Understand and grow</h3>
            <p>Explore your business insights and practical next steps.</p>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-image">
          <img src={businessImage} alt="Woman entrepreneur managing her boutique" />
        </div>
        <div className="closing-copy">
          <span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>You bring the ambition.<br />We'll help with the numbers.</h2>
          <p>
            Start building a clearer picture of your business today.
          </p>
          <Link to="/signup" className="primary-cta">
            Create your free account <span>→</span>
          </Link>
        </div>
      </section>

      <footer className="site-footer">
        <Link to="/" className="site-logo">
          <span className="logo-mark">S</span>
          <span>SakhiBiz<span className="logo-ai"> AI</span></span>
        </Link>
        <p>Your AI Co-Founder. Your Business. Your Growth.</p>
        <span>© 2026 SakhiBiz AI. Built to support women in business.</span>
      </footer>
    </main>
  );
}

export default Welcome;