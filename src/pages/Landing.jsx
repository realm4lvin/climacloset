import { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const getStyles = (isMobile, isTablet) => ({
  landingPage: {
    backgroundColor: '#FFFFFF',
    minHeight: '100vh',
    color: '#111111',
    position: 'relative',
  },
  heroSection: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: isMobile ? '40px 20px 64px' : isTablet ? '56px 28px 80px' : '72px 32px 96px',
    display: 'grid',
    gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1.15fr',
    gap: isMobile ? '40px' : '48px',
    alignItems: 'center',
  },
  heroLeft: {
    textAlign: 'left',
    paddingRight: isMobile || isTablet ? '0' : '16px',
  },
  heroTitle: {
    fontSize: isMobile ? '38px' : isTablet ? '46px' : '54px',
    fontWeight: '800',
    letterSpacing: '-1.8px',
    lineHeight: '1.08',
    color: '#111111',
    marginBottom: '22px',
  },
  highlight: {
    color: '#046307',
  },
  heroSubtitle: {
    fontSize: isMobile ? '16px' : '18px',
    color: '#555555',
    lineHeight: '1.65',
    marginBottom: '36px',
    maxWidth: '480px',
  },
  heroButtons: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  btnPrimaryLarge: {
    backgroundColor: '#046307',
    color: '#FFFFFF',
    border: 'none',
    padding: '15px 32px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '16px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'background-color 0.25s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
  },
  heroRight: {
    position: 'relative',
    height: isMobile ? '360px' : '520px',
    width: '100%',
    maxWidth: isTablet ? '580px' : '100%',
    margin: isTablet ? '0 auto' : '0',
  },
  collageCardTopLeft: {
    position: 'absolute',
    top: '0px',
    left: isMobile ? '4px' : '24px',
    width: isMobile ? '115px' : '165px',
    height: isMobile ? '90px' : '130px',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 12px 28px rgba(17, 17, 17, 0.08)',
    backgroundColor: '#F6F8F6',
    willChange: 'transform',
  },
  collageCardTopRight: {
    position: 'absolute',
    top: '0px',
    right: isMobile ? '8px' : '36px',
    width: isMobile ? '95px' : '130px',
    height: isMobile ? '68px' : '90px',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 12px 28px rgba(17, 17, 17, 0.08)',
    backgroundColor: '#F6F8F6',
    willChange: 'transform',
  },
  collageCardCenter: {
    position: 'absolute',
    top: isMobile ? '55px' : '85px',
    left: isMobile ? '50%' : '175px',
    transform: isMobile ? 'translateX(-50%)' : 'none',
    width: isMobile ? '165px' : '235px',
    height: isMobile ? '225px' : '320px',
    borderRadius: '28px',
    overflow: 'hidden',
    boxShadow: '0 20px 44px rgba(17, 17, 17, 0.14)',
    backgroundColor: '#F6F8F6',
    zIndex: 2,
    willChange: 'transform',
  },
  collageCardBottomLeft: {
    position: 'absolute',
    bottom: isMobile ? '14px' : '28px',
    left: '0px',
    width: isMobile ? '130px' : '190px',
    height: isMobile ? '165px' : '240px',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 16px 36px rgba(17, 17, 17, 0.1)',
    backgroundColor: '#F6F8F6',
    zIndex: 1,
    willChange: 'transform',
  },
  collageCardMidRight: {
    position: 'absolute',
    top: isMobile ? '85px' : '125px',
    right: '0px',
    width: isMobile ? '105px' : '145px',
    height: isMobile ? '135px' : '190px',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 14px 32px rgba(17, 17, 17, 0.09)',
    backgroundColor: '#F6F8F6',
    zIndex: 1,
    willChange: 'transform',
  },
  collageCardBottomRight: {
    position: 'absolute',
    bottom: isMobile ? '4px' : '10px',
    right: isMobile ? '6px' : '16px',
    width: isMobile ? '115px' : '165px',
    height: isMobile ? '100px' : '145px',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 14px 32px rgba(17, 17, 17, 0.09)',
    backgroundColor: '#F6F8F6',
    zIndex: 3,
    willChange: 'transform',
  },
  collageImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  walkthroughSection: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: isMobile ? '64px 20px 80px' : '96px 32px 140px',
    borderTop: '1px solid #EAEAEA',
    scrollMarginTop: '80px',
  },
  sectionHeader: {
    textAlign: 'center',
    maxWidth: '640px',
    margin: isMobile ? '0 auto 48px' : '0 auto 80px',
  },
  sectionHeading: {
    fontSize: isMobile ? '30px' : isTablet ? '34px' : '38px',
    fontWeight: '800',
    letterSpacing: '-1.1px',
    color: '#111111',
    margin: '0 0 12px 0',
  },
  sectionSubheading: {
    fontSize: isMobile ? '15px' : '16px',
    color: '#666666',
    lineHeight: '1.6',
    margin: 0,
  },
  walkthroughGrid: {
    display: 'grid',
    gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1.05fr',
    gap: isMobile ? '40px' : '72px',
    alignItems: 'flex-start',
  },
  stepsColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: isMobile || isTablet ? '24px' : '140px',
    paddingTop: isMobile || isTablet ? '0' : '40px',
    paddingBottom: isMobile || isTablet ? '0' : '120px',
  },
  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    padding: isMobile ? '24px' : '32px',
    border: '1.5px solid #EFEFEF',
    opacity: isMobile || isTablet ? 1 : 0.45,
    transform: isMobile || isTablet ? 'scale(1)' : 'scale(0.98)',
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    cursor: isMobile || isTablet ? 'pointer' : 'default',
  },
  stepCardActive: {
    backgroundColor: '#F6F8F6',
    borderRadius: '24px',
    padding: isMobile ? '24px' : '32px',
    border: '1.5px solid #046307',
    boxShadow: '0 16px 40px rgba(4, 99, 7, 0.08)',
    opacity: 1,
    transform: 'scale(1)',
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    cursor: isMobile || isTablet ? 'pointer' : 'default',
  },
  stepNumber: {
    fontSize: '22px',
    fontWeight: '900',
    color: '#046307',
    marginBottom: '12px',
  },
  stepTitle: {
    fontSize: '22px',
    fontWeight: '800',
    color: '#111111',
    margin: '0 0 10px 0',
    letterSpacing: '-0.4px',
  },
  stepDescription: {
    fontSize: '15px',
    color: '#555555',
    lineHeight: '1.65',
    margin: 0,
  },
  imageStickyWrapper: {
    position: isMobile || isTablet ? 'relative' : 'sticky',
    top: isMobile || isTablet ? '0' : '120px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  visualStage: {
    position: 'relative',
    width: '100%',
    maxWidth: '420px',
    height: isMobile ? '460px' : '580px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stageLayer: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  customArtwork: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    display: 'block',
  },
  placeholderCanvas: {
    width: isMobile ? '100%' : '320px',
    height: isMobile ? '440px' : '560px',
    borderRadius: '36px',
    backgroundColor: '#F6F8F6',
    border: '1.5px dashed #046307',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '28px',
    textAlign: 'center',
    boxSizing: 'border-box',
  },
  featuresSection: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: isMobile ? '64px 20px' : '96px 32px',
    borderTop: '1px solid #EAEAEA',
    scrollMarginTop: '80px',
  },
  featuresGrid2Cols: {
    display: 'grid',
    gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
    gap: isMobile ? '24px' : '32px',
  },
  featureCardWide: {
    backgroundColor: '#F6F8F6',
    borderRadius: '32px',
    padding: isMobile ? '32px 24px' : '48px',
    border: '1px solid #EAEAEA',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  featureCardTitle: {
    fontSize: isMobile ? '22px' : '24px',
    fontWeight: '800',
    color: '#111111',
    marginBottom: '12px',
    letterSpacing: '-0.5px',
  },
  featureCardDesc: {
    fontSize: '15px',
    color: '#555555',
    lineHeight: '1.6',
    marginBottom: '32px',
  },
  featureTickList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  featureTickItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#111111',
  },
  tickIcon: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#E6F4E7',
    color: '#046307',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '900',
    flexShrink: 0,
  },
  faqSection: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: isMobile ? '64px 20px 80px' : '96px 32px 100px',
    borderTop: '1px solid #EAEAEA',
    scrollMarginTop: '80px',
  },
  faqGrid: {
    display: 'grid',
    gridTemplateColumns: isMobile || isTablet ? '1fr' : '0.85fr 1.15fr',
    gap: isMobile ? '32px' : '64px',
    alignItems: 'start',
  },
  faqLeft: {
    position: isMobile || isTablet ? 'relative' : 'sticky',
    top: isMobile || isTablet ? '0' : '120px',
    textAlign: 'left',
  },
  faqList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  faqItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    border: '1.5px solid #EAEAEA',
    padding: isMobile ? '20px' : '24px 28px',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
  },
  faqItemOpen: {
    backgroundColor: '#F6F8F6',
    borderRadius: '20px',
    border: '1.5px solid #046307',
    padding: isMobile ? '20px' : '24px 28px',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
  },
  faqHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '20px',
  },
  faqQuestion: {
    fontSize: isMobile ? '16px' : '17px',
    fontWeight: '700',
    color: '#111111',
    margin: 0,
    lineHeight: '1.4',
    textAlign: 'left',
  },
  faqIconBox: {
    width: '32px',
    height: '32px',
    borderRadius: '9999px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'all 0.25s ease',
  },
  faqAnswerWrapper: {
    display: 'grid',
    transition: 'grid-template-rows 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
  },
  faqAnswerInner: {
    overflow: 'hidden',
  },
  faqAnswer: {
    fontSize: '15px',
    color: '#555555',
    lineHeight: '1.65',
    margin: '14px 0 0 0',
    textAlign: 'left',
  },
  authSection: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: isMobile ? '64px 20px 100px' : '80px 32px 140px',
    borderTop: '1px solid #EAEAEA',
    scrollMarginTop: '80px',
  },
  authGrid: {
    display: 'grid',
    gridTemplateColumns: isMobile || isTablet ? '1fr' : '1.1fr 1fr',
    gap: isMobile ? '40px' : '64px',
    alignItems: 'center',
  },
  authLeftText: {
    textAlign: 'left',
  },
  authBigHeading: {
    fontSize: isMobile ? '38px' : isTablet ? '44px' : '52px',
    fontWeight: '800',
    color: '#111111',
    letterSpacing: '-1.8px',
    lineHeight: '1.1',
    margin: '0 0 16px 0',
  },
  authHighlight: {
    color: '#046307',
  },
  authSubHeading: {
    fontSize: isMobile ? '16px' : '18px',
    color: '#555555',
    lineHeight: '1.6',
    margin: 0,
    maxWidth: '460px',
  },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '36px',
    padding: isMobile ? '32px 24px' : '48px 40px',
    width: '100%',
    boxSizing: 'border-box',
    border: '1.5px solid #EAEAEA',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.06)',
    textAlign: 'center',
    position: 'relative',
  },
  authCardLogo: {
    width: '44px',
    height: '44px',
    borderRadius: '9999px',
    backgroundColor: '#046307',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
    fontSize: '20px',
    margin: '0 auto 16px',
  },
  authCardTitle: {
    fontSize: '26px',
    fontWeight: '800',
    color: '#111111',
    letterSpacing: '-0.6px',
    margin: '0 0 8px 0',
  },
  authCardSub: {
    fontSize: '14px',
    color: '#666666',
    margin: '0 0 24px 0',
    lineHeight: '1.5',
  },
  inputField: {
    width: '100%',
    padding: '14px 18px',
    borderRadius: '14px',
    border: '1.5px solid #E2E2E2',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '12px',
    transition: 'border-color 0.2s ease',
  },
  passwordBox: {
    position: 'relative',
    marginBottom: '8px',
  },
  passwordInput: {
    width: '100%',
    padding: '14px 44px 14px 18px',
    borderRadius: '14px',
    border: '1.5px solid #E2E2E2',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s ease',
  },
  eyeBtn: {
    position: 'absolute',
    right: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#666',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
  },
  criteriaList: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px 12px',
    textAlign: 'left',
    marginBottom: '12px',
    fontSize: '12px',
  },
  criteriaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'color 0.2s ease',
  },
  strengthBarContainer: {
    display: 'flex',
    gap: '6px',
    marginBottom: '16px',
    alignItems: 'center',
  },
  strengthSegment: {
    flex: 1,
    height: '4px',
    borderRadius: '2px',
    backgroundColor: '#E2E2E2',
    transition: 'background-color 0.3s ease',
  },
  dobContainer: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1.5fr 1.2fr',
    gap: '10px',
    marginBottom: '16px',
  },
  selectBox: {
    width: '100%',
    padding: isMobile ? '12px 10px' : '12px 14px',
    borderRadius: '14px',
    border: '1.5px solid #E2E2E2',
    fontSize: '14px',
    backgroundColor: '#FFFFFF',
    outline: 'none',
    boxSizing: 'border-box',
    cursor: 'pointer',
  },
  btnPrimaryAction: {
    width: '100%',
    backgroundColor: '#046307',
    color: '#FFFFFF',
    border: 'none',
    padding: '15px',
    borderRadius: '9999px',
    fontWeight: '700',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
    marginBottom: '14px',
  },
  dividerText: {
    fontSize: '13px',
    color: '#777777',
    margin: '12px 0',
    fontWeight: '600',
    letterSpacing: '0.5px',
  },
  btnGoogle: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    color: '#111111',
    border: '1.5px solid #E2E2E2',
    padding: '13px',
    borderRadius: '9999px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    transition: 'background-color 0.2s ease, border-color 0.2s ease',
    marginBottom: '18px',
  },
  cardFooterText: {
    fontSize: '13px',
    color: '#555555',
    margin: 0,
  },
  linkText: {
    color: '#046307',
    fontWeight: '700',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    padding: 0,
    fontSize: '13px',
    textDecoration: 'underline',
  },
  forgotPasswordText: {
    textAlign: 'left',
    marginBottom: '16px',
  },
  backToTopBtn: {
    position: 'fixed',
    bottom: '32px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '46px',
    height: '46px',
    borderRadius: '50%',
    backgroundColor: '#046307',
    color: '#FFFFFF',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 10px 25px rgba(4, 99, 7, 0.25)',
    zIndex: 99,
    transition: 'opacity 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease',
  },
});

const WALKTHROUGH_STEPS = [
  {
    id: 0,
    number: '01',
    title: 'Snap & Digitize',
    description:
      'Upload or snap pictures of your favorite shirts, trousers, native wears, and shoes into your digital wardrobe once.',
    image: null,
    placeholderLabel: 'Step 01 Design Slot',
  },
  {
    id: 1,
    number: '02',
    title: 'Set Occasion & Mood',
    description:
      'Tell the system where you are headed and your vibe for the day—whether you are leaning Classy, Streetwear, Y2K, or Casual.',
    image: null,
    placeholderLabel: 'Step 02 Design Slot',
  },
  {
    id: 2,
    number: '03',
    title: 'Instant Fit Generation',
    description:
      'The AI instantly pairs your items using real-time atmospheric conditions and the day of the week to deliver top-tier options.',
    image: null,
    placeholderLabel: 'Step 03 Design Slot',
  },
  {
    id: 3,
    number: '04',
    title: 'Save & Schedule',
    description:
      'Lock in your winning look with a single click and pin it directly to your weekly calendar so you never scramble in the morning.',
    image: null,
    placeholderLabel: 'Step 04 Design Slot',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How long does it take to upload my wardrobe?',
    answer:
      'Less than 1 minute to get started. Snap a quick photo or upload directly from your camera roll—our background removal and auto-tagging engine cleans up each piece, identifies fabric weight, and categorizes it automatically. You do not need to upload everything at once; start with your top 10–15 rotation pieces and add more anytime.',
  },
  {
    question: 'Are my outfit photos and wardrobe kept private?',
    answer:
      'Completely. Your digital closet is encrypted and strictly private to your account by default. Your photos are never shared publicly, sold, or used to train public models—only you decide if you ever want to export or share a curated lookbook.',
  },
  {
    question: 'Does Clima Closet understand traditional attire as well as streetwear?',
    answer:
      'Yes. Unlike generic styling tools built solely around Western basics, Clima Closet recognizes cultural and traditional silhouettes from around the world—from tailored kaftans and tunics to sarees, kimonos, and embroidered formalwear—side-by-side with streetwear, corporate tailoring, and casual essentials.',
  },
  {
    question: 'How does the weather integration work?',
    answer:
      'Before recommending an outfit, Clima Closet checks live temperature, humidity, and rain forecasts for your location. If humidity spikes or evening rain is expected, it prioritizes breathable weaves or smart layering pieces from your closet so you stay sharp and comfortable all day.',
  },
  {
    question: 'Do I have to buy new clothes for this to work?',
    answer:
      'Not at all. Clima Closet is built around maximizing what you already own—uncovering fresh combinations from pieces sitting in your closet that you rarely thought to pair together.',
  },
];

export default function Landing() {
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [activeStep, setActiveStep] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [authMode, setAuthMode] = useState('signup'); // 'signup' or 'login'
  const [scrollY, setScrollY] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  const stepRefs = useRef([]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth <= 768;
  const isTablet = windowWidth > 768 && windowWidth <= 1024;
  const styles = getStyles(isMobile, isTablet);

  // Live Password Validation Checks
  const hasLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);

  const getPasswordStrength = () => {
    if (!password) return { score: 0, color: '#E2E2E2' };
    let passed = 0;
    if (hasLength) passed++;
    if (hasLower && hasUpper) passed++;
    if (hasNumber) passed++;
    if (hasSpecial) passed++;

    if (passed <= 1) return { score: 1, color: '#DC2626' }; // Red
    if (passed <= 3) return { score: 2, color: '#D97706' }; // Yellow
    return { score: 3, color: '#046307' }; // Green
  };

  const strength = getPasswordStrength();

  // Smooth scroll-linked parallax for the Hero collage & Back-to-Top visibility
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          setScrollY(currentY);
          setShowScrollTop(currentY > 400);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy observer for the Sticky Scrollytelling Walkthrough
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-step'));
            if (!Number.isNaN(index)) {
              setActiveStep(index);
            }
          }
        });
      },
      {
        root: null,
        rootMargin: '-38% 0px -38% 0px',
        threshold: 0,
      }
    );

    const currentRefs = stepRefs.current;
    currentRefs.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      currentRefs.forEach((el) => {
        if (el) observer.unobserve(el);
      });
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  // Handler to switch auth mode and scroll down to the card
  const scrollToAuth = (mode) => {
    setAuthMode(mode);
    const el = document.getElementById('auth-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Connected Google OAuth Handler
  const handleGoogleAuth = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      alert(error.message);
    }
  };

  // Connected Supabase Email/Password Authentication Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (authMode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            dob: `${selectedDay} ${selectedMonth} ${selectedYear}`,
          }
        }
      });

      if (error) {
        alert(error.message);
      } else {
        alert('Sign up successful! Welcome to Clima.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) {
        alert(error.message);
      } else {
        alert('Login successful!');
      }
    }
  };

  const cappedScroll = Math.min(scrollY, 600);

  return (
    <div style={styles.landingPage}>
      <Navbar
        onLoginClick={() => scrollToAuth('login')}
        onGetStartedClick={() => scrollToAuth('signup')}
      />

      {/* Asymmetric Split-Screen Hero Section */}
      <section style={styles.heroSection}>
        <div style={styles.heroLeft}>
          <h1 style={styles.heroTitle}>
            Dress with <span style={styles.highlight}>precision</span>, every single morning.
          </h1>
          <p style={styles.heroSubtitle}>
            Transform the pieces you already own into a living digital closet. Clima Closet pairs your wardrobe to the weather, your calendar, and your exact mood—effortlessly.
          </p>
          <div style={styles.heroButtons}>
            <button
              onClick={() => scrollToAuth('signup')}
              style={styles.btnPrimaryLarge}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#034d05';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(4, 99, 7, 0.22)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#046307';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Join Clima
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <div style={styles.heroRight}>
          <div style={{ ...styles.collageCardTopLeft, transform: `translate3d(0, ${cappedScroll * -0.06}px, 0)` }}>
            <img src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=500&q=80" alt="Breathable fabrics" style={styles.collageImage} />
          </div>
          <div style={{ ...styles.collageCardTopRight, transform: `translate3d(0, ${cappedScroll * 0.05}px, 0)` }}>
            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=500&q=80" alt="Sunny day outfit" style={styles.collageImage} />
          </div>
          <div
            style={{
              ...styles.collageCardCenter,
              transform: isMobile
                ? `translate3d(-50%, ${cappedScroll * -0.03}px, 0)`
                : `translate3d(0, ${cappedScroll * -0.03}px, 0)`,
            }}
          >
            <img src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80" alt="Editorial street style" style={styles.collageImage} />
          </div>
          <div style={{ ...styles.collageCardBottomLeft, transform: `translate3d(0, ${cappedScroll * 0.04}px, 0)` }}>
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=500&q=80" alt="Layered fit" style={styles.collageImage} />
          </div>
          <div style={{ ...styles.collageCardMidRight, transform: `translate3d(0, ${cappedScroll * -0.05}px, 0)` }}>
            <img src="https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=500&q=80" alt="Wardrobe pieces" style={styles.collageImage} />
          </div>
          <div style={{ ...styles.collageCardBottomRight, transform: `translate3d(0, ${cappedScroll * 0.06}px, 0)` }}>
            <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=500&q=80" alt="Outerwear" style={styles.collageImage} />
          </div>
        </div>
      </section>

      {/* Scroll-Driven Sticky Walkthrough Section (Adapted for Mobile/Tablet vs Desktop) */}
      <section id="how-it-works" style={styles.walkthroughSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionHeading}>Watch how your wardrobe comes alive.</h2>
          <p style={styles.sectionSubheading}>
            {isMobile || isTablet
              ? 'Explore the workflow below to see how Clima Closet curates your daily rotation.'
              : 'Scroll through the workflow below to see how Clima Closet curates your daily rotation in real time.'}
          </p>
        </div>

        {isMobile || isTablet ? (
          /* ================= MOBILE & TABLET EMBEDDED VIEW ================= */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {WALKTHROUGH_STEPS.map((step) => (
              <div
                key={step.id}
                style={{
                  backgroundColor: '#F6F8F6',
                  borderRadius: '28px',
                  padding: '24px',
                  border: '1.5px solid #EAEAEA',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                }}
              >
                <div>
                  <div style={styles.stepNumber}>{step.number}</div>
                  <h3 style={styles.stepTitle}>{step.title}</h3>
                  <p style={styles.stepDescription}>{step.description}</p>
                </div>

                <div
                  style={{
                    width: '100%',
                    height: '360px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {step.image ? (
                    <img
                      src={step.image}
                      alt={step.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '280px',
                        height: '100%',
                        borderRadius: '28px',
                        backgroundColor: '#FFFFFF',
                        border: '1.5px dashed #046307',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '20px',
                        textAlign: 'center',
                        boxSizing: 'border-box',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '800',
                          color: '#046307',
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                        }}
                      >
                        {step.placeholderLabel}
                      </span>
                      <h4
                        style={{
                          fontSize: '18px',
                          fontWeight: '800',
                          color: '#111111',
                          margin: '8px 0 6px',
                        }}
                      >
                        {step.title}
                      </h4>
                      <p
                        style={{
                          fontSize: '12px',
                          color: '#666666',
                          lineHeight: '1.5',
                          margin: 0,
                        }}
                      >
                        Drop mockup into <code>WALKTHROUGH_STEPS[{step.id}].image</code>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ================= DESKTOP STICKY SCROLLYTELLING VIEW ================= */
          <div style={styles.walkthroughGrid}>
            <div style={styles.stepsColumn}>
              {WALKTHROUGH_STEPS.map((step, idx) => {
                const isActive = activeStep === step.id;
                return (
                  <div
                    key={step.id}
                    ref={(el) => (stepRefs.current[idx] = el)}
                    data-step={step.id}
                    style={isActive ? styles.stepCardActive : styles.stepCard}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <div style={styles.stepNumber}>{step.number}</div>
                    <h3 style={styles.stepTitle}>{step.title}</h3>
                    <p style={styles.stepDescription}>{step.description}</p>
                  </div>
                );
              })}
            </div>

            <div style={styles.imageStickyWrapper}>
              <div style={styles.visualStage}>
                {WALKTHROUGH_STEPS.map((step) => {
                  const isActive = activeStep === step.id;
                  return (
                    <div
                      key={step.id}
                      style={{
                        ...styles.stageLayer,
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'translateY(0px) scale(1)' : 'translateY(14px) scale(0.97)',
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                    >
                      {step.image ? (
                        <img src={step.image} alt={step.title} style={styles.customArtwork} />
                      ) : (
                        <div style={styles.placeholderCanvas}>
                          <span style={{ fontSize: '12px', fontWeight: '800', color: '#046307', letterSpacing: '1px', textTransform: 'uppercase' }}>
                            {step.placeholderLabel}
                          </span>
                          <h4 style={{ fontSize: '20px', fontWeight: '800', color: '#111111', margin: '10px 0 8px' }}>
                            {step.title}
                          </h4>
                          <p style={{ fontSize: '13px', color: '#666666', lineHeight: '1.5', margin: 0 }}>
                            Drop your custom designed mockup image into <code>WALKTHROUGH_STEPS[{step.id}].image</code>
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Clean 2-Card Features Section */}
      <section id="features" style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionHeading}>Designed around your actual lifestyle.</h2>
          <p style={styles.sectionSubheading}>
            Clima Closet combines real-time weather analytics with advanced garment understanding to make choosing what to wear effortless.
          </p>
        </div>

        <div style={styles.featuresGrid2Cols}>
          <div style={styles.featureCardWide}>
            <div>
              <h3 style={styles.featureCardTitle}>Atmospheric & Global Intelligence</h3>
              <p style={styles.featureCardDesc}>
                Engineered to seamlessly coordinate both western wardrobe staples and traditional cultural silhouettes under live weather conditions.
              </p>
              <div style={styles.featureTickList}>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>Real-time temperature & humidity tracking</span>
                </div>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>Cultural & traditional attire recognition</span>
                </div>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>Smart fabric weight and layer optimization</span>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.featureCardWide}>
            <div>
              <h3 style={styles.featureCardTitle}>Automation & Zero-Panic Routine</h3>
              <p style={styles.featureCardDesc}>
                Eliminate morning decision fatigue by connecting your wardrobe directly to your weekly commitments.
              </p>
              <div style={styles.featureTickList}>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>Calendar event auto-syncing</span>
                </div>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>Instant one-click outfit generation</span>
                </div>
                <div style={styles.featureTickItem}>
                  <div style={styles.tickIcon}>✓</div>
                  <span>100% private encrypted digital wardrobe</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimalist FAQ Accordion Section */}
      <section id="faq" style={styles.faqSection}>
        <div style={styles.faqGrid}>
          <div style={styles.faqLeft}>
            <h2 style={styles.sectionHeading}>Everything you need to know.</h2>
            <p style={styles.sectionSubheading}>
              Straightforward answers on digitizing your closet, privacy, and how our daily styling engine works.
            </p>
          </div>

          <div style={styles.faqList}>
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={item.question}
                  style={isOpen ? styles.faqItemOpen : styles.faqItem}
                  onClick={() => toggleFaq(index)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleFaq(index);
                    }
                  }}
                >
                  <div style={styles.faqHeader}>
                    <h3 style={styles.faqQuestion}>{item.question}</h3>
                    <div
                      style={{
                        ...styles.faqIconBox,
                        backgroundColor: isOpen ? '#046307' : '#F3F5F3',
                        color: isOpen ? '#FFFFFF' : '#111111',
                        transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M7 1.5V12.5M1.5 7H12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>

                  <div style={{ ...styles.faqAnswerWrapper, gridTemplateRows: isOpen ? '1fr' : '0fr' }}>
                    <div style={styles.faqAnswerInner}>
                      <p style={styles.faqAnswer}>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Inline Side-by-Side Auth Section */}
      <section id="auth-section" style={styles.authSection}>
        <div style={styles.authGrid}>
          <div style={styles.authLeftText}>
            <h2 style={styles.authBigHeading}>
              Join <span style={styles.authHighlight}>Clima</span> today.
            </h2>
            <p style={styles.authSubHeading}>
              Transform your wardrobe into an intelligent, weather-aware digital closet. Sync your calendar, eliminate morning friction, and dress with absolute precision every day.
            </p>
          </div>

          <div style={styles.authCard}>
            <div style={styles.authCardLogo}>C</div>
            <h2 style={styles.authCardTitle}>
              {authMode === 'signup' ? 'Welcome to Clima' : 'Welcome back to Clima'}
            </h2>
            <p style={styles.authCardSub}>
              {authMode === 'signup'
                ? 'Discover effortless daily rotations and weather-smart styling tailored to your wardrobe.'
                : 'Log in to access your digital wardrobe and smart daily calendar.'}
            </p>

            <form onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.inputField}
                required
              />

              <div style={styles.passwordBox}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={authMode === 'signup' ? 'Create a password' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.passwordInput}
                  required
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>

              {/* Professional Interactive Password Criteria Checklist & Strength Bar (Signup Only) */}
              {authMode === 'signup' && (
                <>
                  <div style={styles.criteriaList}>
                    <div style={{ ...styles.criteriaItem, color: hasLength ? '#046307' : '#666666' }}>
                      <span>{hasLength ? '✓' : '•'}</span> 8+ characters
                    </div>
                    <div style={{ ...styles.criteriaItem, color: (hasLower && hasUpper) ? '#046307' : '#666666' }}>
                      <span>{(hasLower && hasUpper) ? '✓' : '•'}</span> Upper & lowercase
                    </div>
                    <div style={{ ...styles.criteriaItem, color: hasNumber ? '#046307' : '#666666' }}>
                      <span>{hasNumber ? '✓' : '•'}</span> At least 1 number
                    </div>
                    <div style={{ ...styles.criteriaItem, color: hasSpecial ? '#046307' : '#666666' }}>
                      <span>{hasSpecial ? '✓' : '•'}</span> 1 special character
                    </div>
                  </div>

                  <div style={styles.strengthBarContainer}>
                    <div style={{ ...styles.strengthSegment, backgroundColor: strength.score >= 1 ? strength.color : '#E2E2E2' }} />
                    <div style={{ ...styles.strengthSegment, backgroundColor: strength.score >= 2 ? strength.color : '#E2E2E2' }} />
                    <div style={{ ...styles.strengthSegment, backgroundColor: strength.score >= 3 ? strength.color : '#E2E2E2' }} />
                  </div>
                </>
              )}

              {/* Day / Month / Year Picker (Signup Only) */}
              {authMode === 'signup' && (
                <div style={styles.dobContainer}>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    style={styles.selectBox}
                    required
                  >
                    <option value="" disabled>Day</option>
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>

                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    style={styles.selectBox}
                    required
                  >
                    <option value="" disabled>Month</option>
                    {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>

                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    style={styles.selectBox}
                    required
                  >
                    <option value="" disabled>Year</option>
                    {Array.from({ length: 120 }, (_, i) => {
                      const year = new Date().getFullYear() - i;
                      return <option key={year} value={year}>{year}</option>;
                    })}
                  </select>
                </div>
              )}

              {/* Forgot Password (Login Only) */}
              {authMode === 'login' && (
                <div style={styles.forgotPasswordText}>
                  <button
                    type="button"
                    style={styles.linkText}
                    onClick={() => alert('Password reset instructions sent to your email.')}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                style={styles.btnPrimaryAction}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#034d05')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#046307')}
              >
                {authMode === 'signup' ? 'Continue' : 'Log in'}
              </button>
            </form>

            <div style={styles.dividerText}>OR</div>

            <button
              type="button"
              style={styles.btnGoogle}
              onClick={handleGoogleAuth}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#111111')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E2E2E2')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.95H1.2v3.15C3.16 21.32 7.22 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.25c-.25-.72-.38-1.49-.38-2.25s.13-1.53.38-2.25V6.6H1.2C.44 8.14 0 9.88 0 12s.44 3.86 1.2 5.4l4.08-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.22 0 3.16 2.68 1.2 6.6l4.08 3.15c.95-2.84 3.6-4.95 6.72-4.95z" />
              </svg>
              Continue with Google
            </button>

            {authMode === 'signup' ? (
              <p style={styles.cardFooterText}>
                Already have an account?{' '}
                <button type="button" style={styles.linkText} onClick={() => setAuthMode('login')}>
                  Log in
                </button>
              </p>
            ) : (
              <p style={styles.cardFooterText}>
                New to Clima?{' '}
                <button type="button" style={styles.linkText} onClick={() => setAuthMode('signup')}>
                  Join
                </button>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Floating Centered Back to Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          style={styles.backToTopBtn}
          aria-label="Back to top"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#034d05';
            e.currentTarget.style.transform = 'translateX(-50%) translateY(-3px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#046307';
            e.currentTarget.style.transform = 'translateX(-50%) translateY(0)';
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="19" x2="12" y2="5"></line>
            <polyline points="5 12 12 5 19 12"></polyline>
          </svg>
        </button>
      )}

      <Footer />
    </div>
  );
}