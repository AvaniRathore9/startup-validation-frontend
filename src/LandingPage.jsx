import { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  FileText,
  Globe,
  Layers,
  MapPin,
  Menu,
  Newspaper,
  Radar,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "./api/client.js";
import LanguageSwitcher from "./components/LanguageSwitcher.jsx";
import "./LandingPage.css";

const PREVIEW_TABS = {
  local: {
    badge: "2 km Local Scan · OSM + Photon",
    title: "Specialty Coffee Cafe",
    subtitle: "Arera Colony, Bhopal · PIN 462016 · 2 km radius",
    metrics: [
      { label: "Offline within 2 km", value: "11" },
      { label: "Scan speed", value: "3.6s" },
      { label: "Radius covered", value: "2 km" },
    ],
    items: [
      { name: "Local Espresso & Bakehouse", tag: "Cafe · 0.6 km away", source: "OSM Overpass" },
      { name: "Corner Brew House", tag: "Restaurant / Cafe · 1.2 km away", source: "Photon OSM" },
      { name: "Campus Chai & Coffee", tag: "Quick Bite · 1.7 km away", source: "OSM Overpass" },
    ],
  },
  online: {
    badge: "Online & Market Signals · Live RSS",
    title: "Apps, Brands & News",
    subtitle: "India App Store + Wikipedia + Google News RSS",
    metrics: [
      { label: "Apps & brands", value: "16" },
      { label: "News signals", value: "6" },
      { label: "Sources used", value: "5" },
    ],
    items: [
      { name: "Regional Specialty Coffee Apps", tag: "iOS India Store · Rated apps", source: "iTunes Search" },
      { name: "Indian Cafe Chain Benchmarks", tag: "Brand presence & market notes", source: "Wikipedia" },
      { name: "Bhopal QSR & Specialty Beverages", tag: "Recent city retail coverage", source: "Google News" },
    ],
  },
  report: {
    badge: "Validation Report · Auto-Generated",
    title: "Market Opportunity Snapshot",
    subtitle: "SWOT, Competitor Density & Action Plan",
    metrics: [
      { label: "Opportunity Score", value: "88 / 100" },
      { label: "Target City", value: "Bhopal" },
      { label: "Categories", value: "18" },
    ],
    items: [
      { name: "Moderate 2 km cafe density", tag: "Room for grab-and-go student pricing", source: "Location Insight" },
      { name: "Digital loyalty differentiation", tag: "Fast ordering app stands out locally", source: "SWOT Signal" },
      { name: "PDF & investor share links", tag: "Coming soon in Premium Plan", source: "Export Gate" },
    ],
  },
};

const FEATURES = [
  {
    icon: Radar,
    title: "2 km Hyperlocal Competitor Scan",
    description:
      "Auto-detect browser GPS or type any 6-digit Indian PIN code to map real nearby shops, cafes, clinics, and services within 2 km.",
  },
  {
    icon: Smartphone,
    title: "Online Apps & Brand Benchmarks",
    description:
      "Pulls competing Indian mobile apps from the Apple App Store and established brand context from Wikipedia in parallel.",
  },
  {
    icon: Newspaper,
    title: "Live Industry & City News",
    description:
      "Fetches fresh Google News India headlines tailored to your idea category and city so you validate demand with current context.",
  },
  {
    icon: FileText,
    title: "Structured Validation Reports",
    description:
      "Combines competitor density, SWOT highlights, review themes, and opportunity scoring in one clean workspace dashboard.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Describe your idea & location",
    text: "Pick one of 18 business categories and click Use My Location (GPS), enter a 6-digit PIN code, or type your city.",
  },
  {
    num: "02",
    title: "Scan 5 live open sources at once",
    text: "FirstCheck searches OpenStreetMap Overpass, Photon POIs, Apple App Store India, Google News RSS, and Wikipedia in parallel.",
  },
  {
    num: "03",
    title: "Decide with clear market data",
    text: "Inspect offline vs. online competitors, generate an instant validation report, and refine your positioning before spending.",
  },
];

const DATA_SOURCES = [
  { icon: Compass, label: "OpenStreetMap Overpass" },
  { icon: MapPin, label: "Photon OSM POI Search" },
  { icon: Layers, label: "India Post Official PIN API" },
  { icon: Smartphone, label: "Apple App Store India" },
  { icon: Globe, label: "Google News RSS & Wikipedia" },
];

export default function LandingPage({ onSignIn, onGetStarted }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState("local");
  const [pinInput, setPinInput] = useState("462011");
  const [pinState, setPinState] = useState({
    loading: false,
    result: "Shiksha Mandal, Bhopal, Madhya Pradesh (PIN 462011)",
    error: "",
  });

  const activePreview = PREVIEW_TABS[previewTab];

  const handleQuickPinTest = async (e) => {
    e.preventDefault();
    const digits = pinInput.replace(/\D/g, "").slice(0, 6);
    setPinInput(digits);
    if (digits.length !== 6) {
      setPinState({ loading: false, result: "", error: "Enter a 6-digit Indian PIN code." });
      return;
    }

    setPinState({ loading: true, result: "", error: "" });
    try {
      const info = await api.lookupPinCode(digits);
      if (info?.status !== "Success") {
        setPinState({
          loading: false,
          result: "",
          error: info?.message || `No post office found for PIN ${digits}.`,
        });
        return;
      }
      const area = Array.isArray(info.localities) && info.localities.length > 0 ? info.localities[0] : "";
      const summary = [area, info.district, info.state].filter(Boolean).join(", ");
      setPinState({
        loading: false,
        result: `${summary || "Location verified"} (PIN ${digits})`,
        error: "",
      });
    } catch (err) {
      setPinState({
        loading: false,
        result: "",
        error: err.message || "Could not look up that PIN code right now.",
      });
    }
  };

  return (
    <div className="fc-landing">
      <header className="fc-landing-nav-wrap">
        <div className="fc-landing-container fc-landing-nav">
          <a href="#top" className="fc-nav-brand">
            <span className="fc-nav-logo">
              <Sparkles size={18} strokeWidth={2.3} />
            </span>
            <span className="fc-nav-title" data-no-translate="true">
              FirstCheck<span>.</span>
            </span>
          </a>

          <nav className="fc-nav-links" aria-label="Landing navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div className="fc-nav-actions">
            <LanguageSwitcher variant="compact" />
            <button type="button" className="fc-btn fc-btn-ghost fc-desktop-only" onClick={onSignIn}>
              Sign In
            </button>
            <button type="button" className="fc-btn fc-btn-primary fc-desktop-only" onClick={onGetStarted}>
              Get Started Free
            </button>
            <button
              type="button"
              className="fc-mobile-menu-btn"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="fc-mobile-drawer">
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <div className="fc-mobile-drawer-actions">
              <button
                type="button"
                className="fc-btn fc-btn-outline fc-btn-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="fc-btn fc-btn-primary fc-btn-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGetStarted();
                }}
              >
                Get Started Free
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        <section className="fc-hero">
          <div className="fc-landing-container fc-hero-grid">
            <div className="fc-hero-copy">
              <div className="fc-eyebrow">
                <Search size={13} />
                <span>Real-Time Startup &amp; Local Market Intelligence</span>
              </div>

              <h1>Validate your startup idea with real local data before you build.</h1>

              <p className="fc-hero-subtitle">
                FirstCheck scans nearby offline competitors within 2 km using browser GPS or any
                6-digit Indian PIN code, tracks competing apps and market news in real time, and
                scores your market opportunity in seconds.
              </p>

              <div className="fc-hero-cta">
                <button type="button" className="fc-btn fc-btn-primary fc-btn-lg" onClick={onGetStarted}>
                  Validate Your Idea Free
                  <ArrowRight size={17} />
                </button>
                <button type="button" className="fc-btn fc-btn-outline fc-btn-lg" onClick={onSignIn}>
                  Sign In to Workspace
                </button>
              </div>

              <div className="fc-hero-checks">
                <span>
                  <Check size={15} /> Free to start — no card required
                </span>
                <span>
                  <Check size={15} /> 18 startup categories
                </span>
                <span>
                  <Check size={15} /> 100% live public data sources
                </span>
              </div>
            </div>

            <div className="fc-hero-preview" aria-label="Interactive product preview">
              <div className="fc-preview-topbar">
                <div className="fc-window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="fc-preview-url">firstcheck · live 2 km scanner</span>
              </div>

              <div className="fc-preview-body">
                <div className="fc-preview-tabs">
                  <button
                    type="button"
                    className={previewTab === "local" ? "active" : ""}
                    onClick={() => setPreviewTab("local")}
                  >
                    2 km Local Map
                  </button>
                  <button
                    type="button"
                    className={previewTab === "online" ? "active" : ""}
                    onClick={() => setPreviewTab("online")}
                  >
                    Apps &amp; News
                  </button>
                  <button
                    type="button"
                    className={previewTab === "report" ? "active" : ""}
                    onClick={() => setPreviewTab("report")}
                  >
                    Report Score
                  </button>
                </div>

                <div className="fc-preview-head">
                  <span className="fc-preview-badge">{activePreview.badge}</span>
                  <h3>{activePreview.title}</h3>
                  <p>{activePreview.subtitle}</p>
                </div>

                <div className="fc-preview-metrics">
                  {activePreview.metrics.map((m) => (
                    <div key={m.label} className="fc-preview-metric">
                      <span>{m.label}</span>
                      <strong>{m.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="fc-preview-list">
                  {activePreview.items.map((item) => (
                    <div key={item.name} className="fc-preview-item">
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.tag}</small>
                      </div>
                      <span>{item.source}</span>
                    </div>
                  ))}
                </div>

                <form className="fc-pin-tester" onSubmit={handleQuickPinTest}>
                  <label htmlFor="landing-pin-input">Try live India PIN detection:</label>
                  <div className="fc-pin-tester-row">
                    <input
                      id="landing-pin-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="6-digit PIN (e.g. 462011)"
                    />
                    <button type="submit" disabled={pinState.loading}>
                      {pinState.loading ? "Checking..." : "Test PIN"}
                    </button>
                  </div>
                  {pinState.result && <p className="fc-pin-ok">{pinState.result}</p>}
                  {pinState.error && <p className="fc-pin-err">{pinState.error}</p>}
                </form>
              </div>
            </div>
          </div>
        </section>

        <section className="fc-sources-strip" aria-label="Live open data sources">
          <div className="fc-landing-container fc-sources-inner">
            <span className="fc-sources-label">POWERED BY LIVE PUBLIC SOURCES</span>
            <div className="fc-sources-items">
              {DATA_SOURCES.map((source) => {
                const Icon = source.icon;
                return (
                  <span key={source.label} className="fc-source-pill">
                    <Icon size={14} />
                    {source.label}
                  </span>
                );
              })}
            </div>
          </div>
        </section>

        <section id="features" className="fc-section">
          <div className="fc-landing-container">
            <div className="fc-section-head">
              <span>CAPABILITIES</span>
              <h2>Everything you need to test demand quickly</h2>
              <p>
                Built for practical Indian founders who want real nearby numbers rather than guessed
                slide decks.
              </p>
            </div>

            <div className="fc-features-grid">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <article key={feat.title} className="fc-feature-card">
                    <div className="fc-feature-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{feat.title}</h3>
                    <p>{feat.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="fc-section fc-section-muted">
          <div className="fc-landing-container">
            <div className="fc-section-head">
              <span>HOW IT WORKS</span>
              <h2>From startup idea to local competitive view in three steps</h2>
            </div>

            <div className="fc-steps-grid">
              {STEPS.map((step) => (
                <div key={step.num} className="fc-step-card">
                  <span className="fc-step-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="fc-section">
          <div className="fc-landing-container">
            <div className="fc-section-head">
              <span>SIMPLE PLANS</span>
              <h2>Start validating free today</h2>
              <p>Begin with generous free validations. Paid upgrades will launch once billing goes live.</p>
            </div>

            <div className="fc-pricing-grid">
              <div className="fc-price-card">
                <div className="fc-price-top">
                  <span className="fc-price-tag">Available Now</span>
                  <h3>Free Plan</h3>
                </div>
                <div className="fc-price-amount">
                  ₹0 <span>/ month</span>
                </div>
                <p>Ideal for exploring your startup idea and local 2 km market fit.</p>
                <ul>
                  <li>
                    <Check size={16} /> Up to 3 saved startup ideas
                  </li>
                  <li>
                    <Check size={16} /> Unlimited live 2 km OSM &amp; App Store scans
                  </li>
                  <li>
                    <Check size={16} /> Up to 5 validation reports
                  </li>
                  <li>
                    <Check size={16} /> Automatic GPS &amp; 6-digit PIN lookup
                  </li>
                </ul>
                <button type="button" className="fc-btn fc-btn-primary fc-btn-full" onClick={onGetStarted}>
                  Start Free Account
                </button>
              </div>

              <div className="fc-price-card fc-price-card-featured">
                <div className="fc-price-top">
                  <span className="fc-coming-pill">
                    <Clock size={12} /> Coming Soon
                  </span>
                  <h3>Premium Plan</h3>
                </div>
                <div className="fc-price-amount">
                  ₹499 <span>/ month</span>
                </div>
                <p>Advanced BI exports and high-volume validations — payment gateway launching soon.</p>
                <ul>
                  <li>
                    <Check size={16} /> Up to 100 saved idea validations
                  </li>
                  <li>
                    <Check size={16} /> Full 14-section Business Intelligence reports
                  </li>
                  <li>
                    <Check size={16} /> PDF &amp; Markdown report exports
                  </li>
                  <li>
                    <Check size={16} /> Shareable investor report links
                  </li>
                </ul>
                <button type="button" className="fc-btn fc-btn-disabled fc-btn-full" disabled>
                  <Clock size={15} /> Coming Soon
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="fc-cta-band">
          <div className="fc-landing-container">
            <div className="fc-cta-card">
              <div>
                <span className="fc-cta-tag">
                  <ShieldCheck size={14} /> 100% Free to Get Started
                </span>
                <h2>Ready to see who is operating within 2 km of your idea?</h2>
                <p>Create your free workspace in seconds and run your first live market scan.</p>
              </div>
              <div className="fc-cta-actions">
                <button type="button" className="fc-btn fc-btn-white fc-btn-lg" onClick={onGetStarted}>
                  Create Free Account
                  <ArrowRight size={17} />
                </button>
                <button type="button" className="fc-btn fc-btn-dark-outline fc-btn-lg" onClick={onSignIn}>
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="fc-footer">
        <div className="fc-landing-container fc-footer-inner">
          <div className="fc-footer-brand">
            <strong data-no-translate="true">
              FirstCheck<span>.</span>
            </strong>
            <span>Startup Intelligence Platform · Built on open real-time web &amp; map data.</span>
          </div>
          <div className="fc-footer-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#pricing">Pricing</a>
            <button type="button" onClick={onSignIn}>
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
