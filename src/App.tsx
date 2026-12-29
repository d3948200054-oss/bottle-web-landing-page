import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  ArrowDownRightIcon,
  BagIcon,
  BrandMark,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SliderArrowsIcon,
  SunIcon,
} from './components/Icons';
import { SafeImage } from './components/SafeImage';
import { VacuumCutaway } from './components/VacuumCutaway';
import {
  FINISH_KEYS,
  FINISH_META,
  HERO_BOTTLE_SRC,
  NAV_ITEMS,
  SHOWCASE_STAGES,
  SIZE_OPTIONS,
  TECHNICAL_SPECS,
  THERMAL_COLD_SRC,
  THERMAL_HOT_SRC,
  type BagItem,
  type FinishId,
  type SizeLabel,
} from './data/product';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [finish, setFinish] = useState<FinishId>('cobalt');
  const [size, setSize] = useState<SizeLabel>('700 ml');
  const [price, setPrice] = useState<number>(1500);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);
  const bagTriggerRef = useRef<HTMLButtonElement | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const swatchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);
  const selectedConfigRef = useRef<{
    finish: FinishId;
    size: SizeLabel;
    price: number;
  }>({ finish: 'cobalt', size: '700 ml', price: 1500 });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage || e.pointerType === 'touch') return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 8;
      targetRotX = -ny * 6;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 3) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=200%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 2.5;
              let nextIdx = 0;
              if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.94) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.32];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 2.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 24,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (drawerOpen) {
          setDrawerOpen(false);
          bagTriggerRef.current?.focus();
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuTriggerRef.current?.focus();
        }
        return;
      }

      if (drawerOpen && e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const visible = Array.from(focusable).filter(
          (el) => el.offsetParent !== null
        );
        if (visible.length === 0) return;
        const first = visible[0];
        const last = visible[visible.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, mobileMenuOpen]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.classList.add('is-locked');
      window.requestAnimationFrame(() => {
        drawerCloseRef.current?.focus();
      });
    } else {
      document.body.classList.remove('is-locked');
    }
    return () => {
      document.body.classList.remove('is-locked');
    };
  }, [drawerOpen]);

  const closeDrawer = () => {
    setDrawerOpen(false);
    bagTriggerRef.current?.focus();
  };

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleSliderKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 8;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      updateSplit(splitPct - step, true);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      updateSplit(splitPct + step, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      updateSplit(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      updateSplit(100, true);
    }
  };

  const selectFinish = (nextFinish: FinishId) => {
    selectedConfigRef.current.finish = nextFinish;
    setFinish(nextFinish);
    setAnnouncement(`Finish changed to ${FINISH_META[nextFinish].name}`);
  };

  const handleSwatchKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (idx + 1) % FINISH_KEYS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (idx - 1 + FINISH_KEYS.length) % FINISH_KEYS.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIdx = FINISH_KEYS.length - 1;
    } else {
      return;
    }
    selectFinish(FINISH_KEYS[nextIdx]);
    swatchRefs.current[nextIdx]?.focus();
  };

  const selectSize = (nextSize: SizeLabel, nextPrice: number) => {
    selectedConfigRef.current.size = nextSize;
    selectedConfigRef.current.price = nextPrice;
    setSize(nextSize);
    setPrice(nextPrice);
    setAnnouncement(`Capacity changed to ${nextSize}, ${formatPrice(nextPrice)}`);
  };

  const cancelPendingCheckout = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
  };

  const addToBag = () => {
    cancelPendingCheckout();
    const activeCfg = selectedConfigRef.current;
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.finish === activeCfg.finish && item.size === activeCfg.size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          finish: activeCfg.finish,
          size: activeCfg.size,
          price: activeCfg.price,
          qty: 1,
        },
      ];
    });
    setAnnouncement(
      `Added Onda Vessel ${FINISH_META[activeCfg.finish].name}, ${activeCfg.size} to bag`
    );
    setMobileMenuOpen(false);
    setDrawerOpen(true);
  };

  const updateBagQty = (idx: number, delta: number) => {
    cancelPendingCheckout();
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const handleCheckout = () => {
    if (checkedOut) return;
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    setCheckedOut(true);
    setAnnouncement('Order confirmed. Thank you.');
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setBag([]);
      setCheckedOut(false);
      closeDrawer();
    }, 1100);
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
  const activeSizeOpt =
    SIZE_OPTIONS.find((s) => s.size === size) ?? SIZE_OPTIONS[1];
  const roundedCold = Math.round(splitPct);
  const roundedHot = 100 - roundedCold;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Onda Vessel Home">
            <BrandMark />
            <span className="brand-wordmark">Onda</span>
          </a>

          <nav className="header-nav-links" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <SunIcon />
              <MoonIcon />
            </button>

            <button
              ref={bagTriggerRef}
              type="button"
              className="icon-btn bag-trigger"
              id="bag-trigger"
              aria-label={`Open order bag (${totalQty} ${totalQty === 1 ? 'item' : 'items'})`}
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-controls="bag-drawer"
              onClick={() => {
                setMobileMenuOpen(false);
                setDrawerOpen(true);
              }}
            >
              <BagIcon />
              <span className="bag-count" id="bag-count" aria-hidden="true">
                {totalQty}
              </span>
            </button>

            <button
              ref={menuTriggerRef}
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav"
          className="mobile-nav"
          aria-label="Mobile"
          hidden={!mobileMenuOpen}
        >
          <div className="container mobile-nav-inner">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* SECTION 1: Framed Studio Hero with Tidal Caustic WebGL Background */}
        <section id="hero" className="hero" aria-labelledby="hero-heading">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="hero-pedestal-card"
                ref={tiltWrapRef}
                id="flask-tilt-wrap"
              >
                <SafeImage
                  src={HERO_BOTTLE_SRC}
                  alt={`Onda Vessel ${size} in ${FINISH_META[finish].name} titanium with knurled flat steel disc cap`}
                  className="hero-bottle-photo"
                  id="hero-flask-img"
                  dataFinish={finish}
                  width={900}
                  height={1200}
                  loading="eager"
                  fetchPriority="high"
                  fallbackLabel="Onda Vessel"
                />
              </div>

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Select vessel finish"
              >
                {FINISH_KEYS.map((key, idx) => {
                  const meta = FINISH_META[key];
                  const isActive = finish === key;
                  return (
                    <button
                      key={key}
                      ref={(el) => {
                        swatchRefs.current[idx] = el;
                      }}
                      type="button"
                      role="radio"
                      tabIndex={isActive ? 0 : -1}
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-finish={key}
                      aria-checked={isActive}
                      aria-label={`${meta.name} finish`}
                      onClick={() => selectFinish(key)}
                      onKeyDown={(e) => handleSwatchKeyDown(e, idx)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ backgroundColor: meta.dot }}
                        aria-hidden="true"
                      />
                      <span className="swatch-label">{meta.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hero-copy">
              <h1 id="hero-heading" className="hero-title">
                Pure water. Zero noise.
              </h1>
              <p className="hero-sub">
                A featherweight Grade-1 titanium vessel capped with CNC knurled
                steel. Built for coastal air, daily studio tables, and 28 hours
                of icy stillness.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary">
                  Configure Vessel
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  Explore Scenes
                  <ArrowDownRightIcon />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 3-Chapter Environmental Showcase */}
        <section
          id="showcase"
          ref={showcaseRef}
          className="showcase-pin"
          aria-labelledby="caption-title"
        >
          <div className="showcase-viewport" id="showcase-viewport">
            <div
              className="showcase-frames"
              id="showcase-panel"
              role="tabpanel"
              aria-labelledby={`stage-tab-${activeStage}`}
            >
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.id}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <SafeImage
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fallbackLabel={stage.title}
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Showcase scenes"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.id}
                    id={`stage-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    aria-controls="showcase-panel"
                    className={`stage-dot-btn${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`${stage.title} (${i + 1} of ${SHOWCASE_STAGES.length})`}
                    onClick={() => selectStage(i)}
                  >
                    <span className="stage-dot-bar" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Thermal Comparison Slider */}
        <section
          id="thermal"
          className="thermal-section"
          aria-labelledby="thermal-heading"
        >
          <div className="container thermal-grid">
            <div className="thermal-copy">
              <h2 id="thermal-heading" className="section-title">
                Glacial cold. Amber heat.
              </h2>
              <p className="section-sub">
                A copper-shielded vacuum core between dual titanium walls holds
                cold water crisp for 28 hours and hot tea steaming for 14.
              </p>

              <div
                className="segmented-control"
                role="group"
                aria-label="Thermal comparison presets"
              >
                <button
                  type="button"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-pressed={splitPct >= 98}
                  aria-controls="comparison-wrap"
                  onClick={() => updateSplit(100, true)}
                >
                  28h Cold
                </button>
                <button
                  type="button"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-pressed={splitPct <= 2}
                  aria-controls="comparison-wrap"
                  onClick={() => updateSplit(0, true)}
                >
                  14h Hot
                </button>
              </div>

              <dl className="thermal-metrics">
                <div className="metric-item">
                  <dt className="metric-label">Cold retention</dt>
                  <dd className="metric-value tabular-nums">3°C</dd>
                </div>
                <div className="metric-item">
                  <dt className="metric-label">Heat retention</dt>
                  <dd className="metric-value tabular-nums">88°C</dd>
                </div>
              </dl>
            </div>

            <div
              className="comparison-wrap"
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <SafeImage
                  src={THERMAL_HOT_SRC}
                  alt="Onda Vessel on dark volcanic stone bathed in golden sunset heat"
                  className="comparison-img"
                  fallbackLabel="14h Hot"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <SafeImage
                  src={THERMAL_COLD_SRC}
                  alt="Onda Vessel resting dry on a sculpted block of translucent glacial ice"
                  className="comparison-img"
                  fallbackLabel="28h Cold"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare cold and hot insulation"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedCold}
                aria-valuetext={`${roundedCold}% cold view, ${roundedHot}% hot view`}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={handleSliderKeyDown}
              >
                <div className="handle-line" aria-hidden="true" />
                <div className="handle-knob" aria-hidden="true">
                  <SliderArrowsIcon />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Craft Bento + Titanium Specs Matrix */}
        <section
          id="craft"
          className="bento-section"
          aria-labelledby="craft-heading"
        >
          <div className="container">
            <div className="section-header-stack">
              <h2 id="craft-heading" className="section-title">
                Milled from pure titanium.
              </h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <SafeImage
                  src={HERO_BOTTLE_SRC}
                  alt="Close-up crop of the knurled brushed stainless steel flat disc cap on Onda Vessel"
                  className="bento-img bento-cap-crop"
                  fallbackLabel="Knurled Flat Disc Cap"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Knurled Disc Cap</h3>
                  <p className="bento-sub">
                    Diamond-machined stainless grip with flush silicone seal
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top bento-diagram reveal-tile">
                <VacuumCutaway />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">Copper Vacuum Core</h3>
                    <p className="bento-sub">
                      Dual-wall reflective cavity blocks radiant heat transfer
                    </p>
                  </div>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title tabular-nums">{size}</h3>
                    <p className="bento-sub tabular-nums">
                      {activeSizeOpt.weight} empty weight
                    </p>
                  </div>
                  <span className="spec-meta">Grade-1 Ti</span>
                </div>
              </article>
            </div>

            <dl className="specs-matrix" aria-label="Technical specifications">
              {TECHNICAL_SPECS.map((spec) => (
                <div key={spec.label} className="specs-matrix-item">
                  <dt className="specs-matrix-key">{spec.label}</dt>
                  <dd className="specs-matrix-val tabular-nums">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* SECTION 5: Interactive Finish & Size Configurator + Order */}
        <section
          id="order"
          className="order-section"
          aria-labelledby="order-heading"
        >
          <div className="container order-grid">
            <div className="order-preview" id="order-preview">
              <SafeImage
                src={HERO_BOTTLE_SRC}
                alt={`Configured Onda Vessel ${size} in ${FINISH_META[finish].name}`}
                className="order-bottle-photo"
                id="order-flask-img"
                dataFinish={finish}
                width={900}
                height={1200}
                style={{ transform: `scale(${activeSizeOpt.scale})` }}
                fallbackLabel={`Onda Vessel · ${size}`}
              />
            </div>

            <div className="order-panel">
              <h2 id="order-heading" className="section-title">
                Onda Vessel
              </h2>
              <p className="order-price tabular-nums" id="order-price">
                {formatPrice(price)}
              </p>

              <div className="config-group">
                <span className="config-label" id="finish-group-label">
                  Finish
                </span>
                <div
                  className="option-row"
                  id="order-finish-row"
                  role="group"
                  aria-labelledby="finish-group-label"
                >
                  {FINISH_KEYS.map((key) => {
                    const meta = FINISH_META[key];
                    const isActive = finish === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={isActive}
                        className={`pill-option${isActive ? ' is-active' : ''}`}
                        onClick={() => selectFinish(key)}
                      >
                        <span
                          className="dot"
                          style={{ backgroundColor: meta.dot }}
                          aria-hidden="true"
                        />
                        {meta.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label" id="capacity-group-label">
                  Capacity
                </span>
                <div
                  className="option-row"
                  id="order-size-row"
                  role="group"
                  aria-labelledby="capacity-group-label"
                >
                  {SIZE_OPTIONS.map((opt) => {
                    const isActive = size === opt.size;
                    return (
                      <button
                        key={opt.size}
                        type="button"
                        aria-pressed={isActive}
                        className={`pill-option tabular-nums${
                          isActive ? ' is-active' : ''
                        }`}
                        onClick={() => selectSize(opt.size, opt.price)}
                      >
                        {opt.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <dl className="spec-list">
                <div className="spec-row">
                  <dt className="spec-key">Dimensions</dt>
                  <dd className="spec-val tabular-nums">
                    {activeSizeOpt.height} × {activeSizeOpt.diameter}
                  </dd>
                </div>
                <div className="spec-row">
                  <dt className="spec-key">Empty weight</dt>
                  <dd className="spec-val tabular-nums">
                    {activeSizeOpt.weight}
                  </dd>
                </div>
                <div className="spec-row">
                  <dt className="spec-key">Thermal core</dt>
                  <dd className="spec-val tabular-nums">28h cold, 14h hot</dd>
                </div>
                <div className="spec-row">
                  <dt className="spec-key">Guarantee</dt>
                  <dd className="spec-val">Lifetime replacement</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn btn-primary btn-full tabular-nums"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                <span className="btn-label" id="add-to-bag-label">
                  Add to Bag — {formatPrice(price)}
                </span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" aria-label="Site footer">
        <div className="container footer-inner">
          <a href="#hero" className="footer-brand">
            Onda
          </a>
          <nav className="footer-nav" aria-label="Footer">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="footer-link">
                {item.label}
              </a>
            ))}
          </nav>
          <span className="footer-copy">© 2026 Onda</span>
        </div>
      </footer>

      {/* Slide-Over Order Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={closeDrawer}
      />
      <aside
        ref={drawerRef}
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Bag
          </h2>
          <button
            ref={drawerCloseRef}
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={closeDrawer}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          <div className="drawer-empty" id="drawer-empty" hidden={bag.length > 0}>
            <p>Your bag is empty.</p>
            <a
              href="#order"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={closeDrawer}
            >
              Configure Vessel
            </a>
          </div>

          <div className="drawer-items" id="drawer-items" hidden={bag.length === 0}>
            {bag.map((item, idx) => (
              <div key={`${item.finish}-${item.size}`} className="bag-item">
                <SafeImage
                  src={HERO_BOTTLE_SRC}
                  alt={`Onda Vessel ${item.size} in ${FINISH_META[item.finish].name}`}
                  className="bag-item-thumb"
                  dataFinish={item.finish}
                  width={56}
                  height={75}
                />
                <div className="bag-item-info">
                  <div className="bag-item-name">Onda Vessel</div>
                  <div className="bag-item-meta tabular-nums">
                    {FINISH_META[item.finish].name} · {item.size} ({formatPrice(item.price)})
                  </div>
                  <div className="bag-qty-row">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Decrease quantity of ${FINISH_META[item.finish].name} ${item.size}`}
                      onClick={() => updateBagQty(idx, -1)}
                    >
                      −
                    </button>
                    <span className="bag-qty tabular-nums" aria-label="Quantity">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Increase quantity of ${FINISH_META[item.finish].name} ${item.size}`}
                      onClick={() => updateBagQty(idx, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="drawer-footer" id="drawer-footer" hidden={bag.length === 0}>
          <div className="drawer-total-row">
            <span>Total</span>
            <span className="drawer-total tabular-nums" id="drawer-total">
              {formatPrice(totalPrice)}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={checkedOut}
            onClick={handleCheckout}
          >
            {checkedOut ? 'Order Confirmed' : 'Checkout'}
          </button>
        </div>
      </aside>
    </>
  );
}
