import { useState, useEffect } from 'react';

const getFooterStyles = (isMobile, isTablet) => ({
  footerWrapper: {
    borderTop: '1px solid #EAEAEA',
    backgroundColor: '#FAFAFA',
    padding: isMobile ? '48px 20px 32px' : '80px 32px 48px',
    marginTop: '80px',
  },
  footerContainer: {
    maxWidth: '1280px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : '1.4fr 1fr 1fr 1fr',
    gap: isMobile ? '36px' : '48px',
    marginBottom: '64px',
    textAlign: 'left',
  },
  footerCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  footerBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: '800',
    fontSize: '18px',
    color: '#111111',
    textDecoration: 'none',
  },
  brandIcon: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '900',
  },
  footerBrandDesc: {
    fontSize: '14px',
    color: '#666666',
    lineHeight: '1.6',
    margin: 0,
    maxWidth: '280px',
  },
  footerColHeading: {
    fontSize: '14px',
    fontWeight: '800',
    color: '#111111',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    margin: '0 0 4px 0',
  },
  footerLinksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  footerLink: {
    color: '#555555',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'color 0.2s ease',
  },
  footerBottomBar: {
    maxWidth: '1280px',
    margin: '0 auto',
    paddingTop: '32px',
    borderTop: '1px solid #E5E8E5',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  footerCopy: {
    fontSize: '13px',
    color: '#777777',
    margin: 0,
  },
  footerRegion: {
    fontSize: '13px',
    color: '#555555',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
});

export default function Footer() {
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth <= 640;
  const isTablet = windowWidth > 640 && windowWidth <= 1024;
  const styles = getFooterStyles(isMobile, isTablet);

  return (
    <footer style={styles.footerWrapper}>
      <div style={styles.footerContainer}>
        {/* Brand Column */}
        <div style={styles.footerCol}>
          <a href="/" style={styles.footerBrand}>
            <span style={styles.brandIcon}>C</span>
            <span>Clima Closet</span>
          </a>
          <p style={styles.footerBrandDesc}>
            Weather-smart fashion intelligence and automated wardrobe scheduling built for modern lifestyles.
          </p>
        </div>

        {/* Product Column */}
        <div style={styles.footerCol}>
          <h4 style={styles.footerColHeading}>Product</h4>
          <ul style={styles.footerLinksList}>
            <li><a href="#how-it-works" style={styles.footerLink}>How it Works</a></li>
            <li><a href="#features" style={styles.footerLink}>Features</a></li>
            <li><a href="#faq" style={styles.footerLink}>FAQ</a></li>
            <li><a href="#auth-section" style={styles.footerLink}>Digital Wardrobe</a></li>
          </ul>
        </div>

        {/* Company Column */}
        <div style={styles.footerCol}>
          <h4 style={styles.footerColHeading}>Company</h4>
          <ul style={styles.footerLinksList}>
            <li><a href="#about" style={styles.footerLink}>About Us</a></li>
            <li><a href="#careers" style={styles.footerLink}>Careers</a></li>
            <li><a href="#press" style={styles.footerLink}>Press Kit</a></li>
            <li><a href="#contact" style={styles.footerLink}>Contact Support</a></li>
          </ul>
        </div>

        {/* Legal Column */}
        <div style={styles.footerCol}>
          <h4 style={styles.footerColHeading}>Legal & Privacy</h4>
          <ul style={styles.footerLinksList}>
            <li><a href="#privacy" style={styles.footerLink}>Privacy Policy</a></li>
            <li><a href="#terms" style={styles.footerLink}>Terms of Service</a></li>
            <li><a href="#security" style={styles.footerLink}>Encryption & Security</a></li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={styles.footerBottomBar}>
        <p style={styles.footerCopy}>
          &copy; {new Date().getFullYear()} Clima Closet. All rights reserved.
        </p>
        <div style={styles.footerRegion}>
          <span>🇳🇬</span> Tailored for weather conditions across Nigeria & Worldwide
        </div>
      </div>
    </footer>
  );
}