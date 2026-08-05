import { WaitlistForm } from "@/components/WaitlistForm";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Mal Egypt Waitlist",
  url: siteUrl,
  description:
    "Join the Mal waitlist for Egypt. Be first to access a modern lending product designed for Egyptian earners.",
  inLanguage: "en-EG",
  isPartOf: {
    "@type": "WebSite",
    name: "Mal",
    url: siteUrl,
  },
  about: {
    "@type": "Organization",
    name: "Mal",
    description: "Lending product testing appetite in Egypt.",
    areaServed: {
      "@type": "Country",
      name: "Egypt",
    },
  },
};

export default function Home() {
  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="shell">
        <header className="site-header">
          <p className="brand">Mal</p>
          <p className="market-chip">Egypt launch</p>
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-heading">
            <div className="hero-copy">
              <h1 id="hero-heading" className="hero-title">
                Credit that fits how Egypt earns.
              </h1>
              <p className="hero-lead">
                Mal is testing a lending product built for Egyptian incomes —
                clear terms, mobile-first, and ready when you are.
              </p>
              <div className="cta-row">
                <a className="btn-primary" href="#waitlist">
                  Join the waitlist
                </a>
                <a className="btn-secondary" href="#waitlist">
                  Get early access
                </a>
              </div>
            </div>

            <aside className="hero-visual" aria-label="Egypt market preview">
              <div className="hero-visual-inner">
                <p className="hero-visual-kicker">Market test · EG</p>
                <h2 className="hero-visual-title">
                  Built around Nile-side pay cycles, not Silicon Valley ones.
                </h2>
                <p className="hero-visual-note">
                  Sign up once. We&apos;ll reach out when Mal opens in Egypt.
                </p>
              </div>
            </aside>
          </section>

          <section
            id="waitlist"
            className="signup"
            aria-labelledby="signup-heading"
          >
            <div className="signup-panel">
              <div className="signup-copy">
                <h2 id="signup-heading">Reserve your spot</h2>
                <p>
                  Tell us how to reach you and where you heard about Mal. One
                  signup per email or phone for the Egypt waitlist.
                </p>
              </div>
              <WaitlistForm />
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Mal · Egypt waitlist · Independent market test</p>
        </footer>
      </div>
    </div>
  );
}
