import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { PageTransition, editorialEase } from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL_PILLARS = [
  {
    tag: '01 · TRACEABILITY',
    heading: 'Every requirement anchored to its exact source.',
    copy: 'BriefReady separates what your client actually asked for from assumptions—preserving original sentences and client replies side by side.',
  },
  {
    tag: '02 · CLIENT CLARITY',
    heading: 'Questions written in everyday English.',
    copy: 'Clients receive a calm, guided form with simple choices—no technical jargon, no account creation, and zero friction.',
  },
  {
    tag: '03 · DEVELOPER BLUEPRINT',
    heading: 'An actionable build plan, not a wall of prose.',
    copy: 'Walk into kickoff with ordered development tasks, explicit constraints, and AI suggestions clearly marked apart from confirmed scope.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const pillarsRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.editorial-row',
        { opacity: 0.2, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: pillarsRef.current,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, pillarsRef);

    return () => ctx.revert();
  }, []);

  return (
    <PageTransition>
      <div style={{ minHeight: '100vh', background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
        {/* Clean Warm Cream Header with Log in & Sign up */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 40,
            background: '#FAF8F3',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div
            className="container-wide"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.95rem 0',
              gap: '1rem',
            }}
          >
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Sparkles size={15} />
              </span>
              <span style={{ fontSize: '1.18rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                BriefReady
              </span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {user ? (
                <Link to="/workspace" className="btn-primary">
                  Open Workspace
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-secondary"
                    style={{ background: '#FFFFFF', padding: '0.52rem 1rem' }}
                  >
                    Log in
                  </Link>
                  <Link to="/signup" className="btn-primary">
                    Sign up
                    <ArrowRight size={15} />
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>

        {/* Asymmetrical Editorial Hero */}
        <section
          style={{
            padding: '5rem 0 4.5rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div className="container-wide">
            <div className="grid-asym" style={{ gap: '3rem', alignItems: 'center' }}>
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: editorialEase }}
                >
                  <span
                    className="font-mono"
                    style={{
                      display: 'inline-block',
                      padding: '0.26rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--accent-primary-dim)',
                      color: 'var(--ai-advisory)',
                      border: '1px solid var(--accent-primary-border)',
                      fontSize: '0.73rem',
                      fontWeight: 500,
                      marginBottom: '1.35rem',
                    }}
                  >
                    CLARITY BEFORE CODE
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.06, ease: editorialEase }}
                  style={{
                    fontSize: 'clamp(2.45rem, 4.8vw, 3.9rem)',
                    fontWeight: 800,
                    lineHeight: 1.07,
                    letterSpacing: '-0.03em',
                    margin: '0 0 1.25rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  Turn vague client briefs into a{' '}
                  <span style={{ color: 'var(--accent-primary)' }}>clear</span>{' '}
                  development plan.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14, ease: editorialEase }}
                  style={{
                    fontSize: '1.06rem',
                    color: 'var(--text-secondary)',
                    maxWidth: '540px',
                    margin: '0 0 2rem',
                  }}
                >
                  BriefReady extracts verified scope from informal client messages,
                  gathers missing answers through a zero-login form, and produces a
                  concise developer execution specification.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2, ease: editorialEase }}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}
                >
                  {user ? (
                    <Link to="/workspace" className="btn-primary" style={{ padding: '0.78rem 1.5rem' }}>
                      Open Workspace
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <>
                      <Link to="/signup" className="btn-primary" style={{ padding: '0.78rem 1.5rem' }}>
                        Get started free
                        <ArrowRight size={15} />
                      </Link>
                      <Link to="/login" className="btn-secondary" style={{ padding: '0.78rem 1.4rem' }}>
                        Log in
                      </Link>
                    </>
                  )}
                </motion.div>
              </div>

              {/* Editorial Before -> After Transformation */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease: editorialEase }}
                style={{ display: 'grid', gap: '1rem' }}
              >
                <div
                  className="surface-panel"
                  style={{
                    padding: '1.5rem',
                    background: '#FFFFFF',
                  }}
                >
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    INFORMAL CLIENT MESSAGE
                  </span>
                  <p style={{ margin: '0.65rem 0 0', fontSize: '0.98rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    “We need a website for our studio where customers can book classes
                    and pay easily. Make it look clean.”
                  </p>
                </div>

                <div
                  className="surface-panel"
                  style={{
                    padding: '1.5rem',
                    background: '#FFFFFF',
                    borderColor: 'var(--accent-primary-border)',
                  }}
                >
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                    VERIFIED EXECUTION PLAN
                  </span>
                  <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.75rem' }}>
                    {[
                      'Class booking & schedule management',
                      'UPI & card checkout (client confirmed)',
                      'Ordered build tasks & open decisions',
                    ].map((line) => (
                      <div key={line} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.92rem', fontWeight: 500 }}>
                        <span
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: '50%',
                            background: 'var(--accent-primary-dim)',
                            color: 'var(--accent-primary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Check size={11} />
                        </span>
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Editorial Value Pillars */}
        <section ref={pillarsRef} className="container-wide" style={{ padding: '4rem 0 5rem' }}>
          <div style={{ display: 'grid' }}>
            {EDITORIAL_PILLARS.map((item, idx) => (
              <div
                key={item.tag}
                className="editorial-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '1.5rem',
                  padding: '2.1rem 0',
                  borderBottom:
                    idx < EDITORIAL_PILLARS.length - 1
                      ? '1px solid var(--border-subtle)'
                      : 'none',
                  alignItems: 'baseline',
                }}
              >
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                  {item.tag}
                </span>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                  {item.heading}
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Polished Footer */}
        <footer
          style={{
            background: '#FFFFFF',
            borderTop: '1px solid var(--border-subtle)',
            padding: '2.2rem 0',
          }}
        >
          <div
            className="container-wide"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>BriefReady</strong>
              <span>·</span>
              <span>From Ambiguity to Execution</span>
            </div>
            <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <Link to="/login">Log in</Link>
              <Link to="/signup" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                Sign up
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
