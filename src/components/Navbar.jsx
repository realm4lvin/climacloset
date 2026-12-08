import { useState, useEffect } from 'react';

const styles = {
  headerWrapper: {
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    boxSizing: 'border-box',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid #eaeaea',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    zIndex: 2,
  },
  logoIcon: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: '800',
  },
  logoText: {
    fontWeight: '800',
    fontSize: '20px',
    letterSpacing: '-0.5px',
    color: '#111111',
  },
  navContainerDesktop: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  link: {
    color: '#666666',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    padding: '10px 16px',
    borderRadius: '50px',
    transition: 'color 0.2s ease, background-color 0.2s ease',
  },
  navActionsDesktop: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  btnOutline: {
    background: 'transparent',
    border: '1.5px solid #d1d1d1',
    color: '#111111',
    padding: '10px 20px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  btnPrimary: {
    backgroundColor: '#046307',
    border: 'none',
    color: '#FFFFFF',
    padding: '10px 22px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  hamburgerBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    color: '#111111',
    zIndex: 1002,
  },
  mobileMenuOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(4px)',
    zIndex: 1000,
  },
  mobileMenuDrawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '280px',
    height: '100vh',
    backgroundColor: '#FFFFFF',
    boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.1)',
    zIndex: 1001,
    display: 'flex',
    flexDirection: 'column',
    padding: '80px 24px 32px',
    boxSizing: 'border-box',
    gap: '24px',
  },
  mobileLinksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  mobileLink: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111111',
    textDecoration: 'none',
    display: 'block',
    padding: '8px 0',
  },
  mobileActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: 'auto',
  },
};

export default function Navbar({ onLoginClick, onGetStartedClick }) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 860 : false
  );
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      setIsMobile(window.innerWidth <= 860);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  const handleSmoothScroll = (e, targetId) => {
    const el = document.getElementById(targetId);
    if (el) {
      e.preventDefault();
      setMenuOpen(false);
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header style={styles.headerWrapper}>
      {/* Left-Aligned Logo on All Screens */}
      <a href="/" style={styles.logoContainer}>
        <span style={styles.logoIcon}>C</span>
        <span style={styles.logoText}>Clima Closet</span>
      </a>

      {!isMobile ? (
        <>
          <nav style={styles.navContainerDesktop}>
            <ul style={styles.navLinks}>
              <li>
                <a
                  href="#how-it-works"
                  style={styles.link}
                  onClick={(e) => handleSmoothScroll(e, 'how-it-works')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#111111';
                    e.currentTarget.style.backgroundColor = '#F6F8F6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#666666';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  style={styles.link}
                  onClick={(e) => handleSmoothScroll(e, 'features')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#111111';
                    e.currentTarget.style.backgroundColor = '#F6F8F6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#666666';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  style={styles.link}
                  onClick={(e) => handleSmoothScroll(e, 'faq')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#111111';
                    e.currentTarget.style.backgroundColor = '#F6F8F6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#666666';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  FAQ
                </a>
              </li>
            </ul>
          </nav>

          <div style={styles.navActionsDesktop}>
            <button style={styles.btnOutline} onClick={onLoginClick}>
              Log in
            </button>
            <button style={styles.btnPrimary} onClick={onGetStartedClick}>
              Get Started
            </button>
          </div>
        </>
      ) : (
        <>
          <button
            style={styles.hamburgerBtn}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              {menuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>

          {menuOpen && (
            <div style={styles.mobileMenuOverlay} onClick={() => setMenuOpen(false)}>
              <div style={styles.mobileMenuDrawer} onClick={(e) => e.stopPropagation()}>
                <ul style={styles.mobileLinksList}>
                  <li>
                    <a href="#how-it-works" style={styles.mobileLink} onClick={(e) => handleSmoothScroll(e, 'how-it-works')}>
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a href="#features" style={styles.mobileLink} onClick={(e) => handleSmoothScroll(e, 'features')}>
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#faq" style={styles.mobileLink} onClick={(e) => handleSmoothScroll(e, 'faq')}>
                      FAQ
                    </a>
                  </li>
                </ul>

                <div style={styles.mobileActions}>
                  <button
                    style={{ ...styles.btnOutline, width: '100%', padding: '12px' }}
                    onClick={() => {
                      setMenuOpen(false);
                      onLoginClick();
                    }}
                  >
                    Log in
                  </button>
                  <button
                    style={{ ...styles.btnPrimary, width: '100%', padding: '12px' }}
                    onClick={() => {
                      setMenuOpen(false);
                      onGetStartedClick();
                    }}
                  >
                    Get Started
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </header>
  );
}