import { useState, useEffect, useRef, CSSProperties, TouchEvent, MouseEvent } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  ShoppingBag, 
  Heart, 
  Hexagon, 
  Volume2, 
  VolumeX, 
  X, 
  Plus, 
  Minus, 
  Check, 
  Sparkles, 
  Info,
  Trash2 
} from 'lucide-react';
import { ToonImage, NavDirection } from '../types';
import { ALL_IZEM_PRODUCTS } from '../data/izemProducts';

// Base64 SVGs to overlay on background for premium film grainy filter texture
const GRAIN_SVG = 'data:image/svg+xml;base64,' + btoa(
  `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#noise)" opacity="0.08"/></svg>`
);

// We dynamically map all products to the Carousel structure
const IMAGES: ToonImage[] = ALL_IZEM_PRODUCTS.map(p => ({ src: p.image, bg: p.bg, panel: p.panel }));
const FIGURINE_DETAILS = ALL_IZEM_PRODUCTS;

// Left Sidebar Categories Quick Switcher configuration
const CATEGORIES = [
  { id: 'CLASSIC', label: 'Classic Can', startIndex: 0 },
  { id: 'JUICY', label: 'Juicy Bottle', startIndex: 9 },
  { id: 'ZERO', label: 'Zero Sugar', startIndex: 13 }
];

// Helper to determine flavor profiles for the modal chart visualizer
const getFlavorProfile = (productName: string, category: string) => {
  if (category === 'IZEM ZERO') {
    return { sweetness: 40, acidity: 70, fizz: 85, energy: 95, fruit: 25 };
  } else if (category === 'IZEM JUICY') {
    let fruit = 85;
    let sweetness = 75;
    if (productName.includes('MOJITO')) {
      fruit = 60;
      sweetness = 65;
    }
    return { sweetness, acidity: 55, fizz: 60, energy: 85, fruit };
  } else {
    // CLASSIC
    let sweetness = 70;
    if (productName.includes('CERISE') || productName.includes('FRAISE') || productName.includes('VANILLE')) {
      sweetness = 78;
    }
    return { sweetness, acidity: 60, fizz: 80, energy: 90, fruit: 10 };
  }
};

// programmatically synthesize audio loops/effects natively (no assets)
class AudioEngine {
  private ctx: AudioContext | null = null;
  public isMuted: boolean = true;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(350, now + 0.04);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {
      console.warn('Web Audio error:', e);
    }
  }

  playWoosh() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.45);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + 0.45);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch (e) {
      console.warn('Web Audio error:', e);
    }
  }

  playFizz() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const duration = 1.2;
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(5500, now + 0.3);
      filter.frequency.exponentialRampToValueAtTime(1100, now + duration);
      filter.Q.setValueAtTime(4.0, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.015, now + 0.3);
      gain.gain.linearRampToValueAtTime(0.001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + duration);
    } catch (e) {
      console.warn('Web Audio error:', e);
    }
  }
}

interface ProductParticle {
  id: number;
  left: string;
  size: string;
  delay: string;
  drift: string;
  duration: string;
  type: 'bubble' | 'spark' | 'leaf' | 'zero';
}

interface CartItem {
  productIndex: number;
  name: string;
  image: string;
  category: string;
  panel: string;
  qty: number;
  unitPrice: number;
}

export default function ToonCarousel() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Custom interactive details states
  const [heartsCount, setHeartsCount] = useState<number[]>(() =>
    Array(ALL_IZEM_PRODUCTS.length).fill(0).map(() => Math.floor(Math.random() * 500) + 100)
  );
  const [hasLiked, setHasLiked] = useState<boolean[]>(() =>
    Array(ALL_IZEM_PRODUCTS.length).fill(false)
  );

  // Audio Engine reference
  const audioEngineRef = useRef<AudioEngine>(new AudioEngine());
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Interactive Cursor trails state
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [followerPos, setFollowerPos] = useState({ x: -100, y: -100 });
  const [cursorHoverType, setCursorHoverType] = useState<'none' | 'hover' | 'drag' | 'like' | 'click' | 'volume'>('none');
  const [isMouseInWindow, setIsMouseInWindow] = useState<boolean>(false);

  const heroContainerRef = useRef<HTMLDivElement>(null);

  // Dynamic flavor-specific particles state
  const [particles, setParticles] = useState<ProductParticle[]>([]);

  // Immersive Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalQty, setModalQty] = useState<number>(1);
  const [animateBars, setAnimateBars] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  // Shopping cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCartAnimating, setIsCartAnimating] = useState<boolean>(false);

  const touchStartX = useRef<number | null>(null);

  // Sync mute state with AudioEngine
  useEffect(() => {
    audioEngineRef.current.isMuted = isMuted;
  }, [isMuted]);

  // Generate flavor-specific particles on active slide change
  useEffect(() => {
    const product = ALL_IZEM_PRODUCTS[activeIndex];
    const pCount = 18;
    const newParticles: ProductParticle[] = [];

    let types: ProductParticle['type'][] = ['bubble'];
    if (product.category === 'IZEM ZERO') {
      types = ['bubble', 'zero'];
    } else if (product.category === 'IZEM JUICY') {
      if (product.name.includes('MOJITO')) {
        types = ['bubble', 'leaf'];
      } else {
        types = ['bubble', 'spark'];
      }
    } else {
      // Classic cans energy sparks
      types = ['bubble', 'spark'];
    }

    for (let i = 0; i < pCount; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      newParticles.push({
        id: i + activeIndex * 100, // unique keys
        left: `${10 + Math.random() * 80}%`,
        size: type === 'zero' || type === 'leaf' ? `${10 + Math.random() * 8}px` : `${3 + Math.random() * 6}px`,
        delay: `${Math.random() * 3.5}s`,
        drift: `${-50 + Math.random() * 100}px`,
        duration: `${4 + Math.random() * 4}s`,
        type
      });
    }
    setParticles(newParticles);
  }, [activeIndex]);

  // Mouse Tracker for custom follower cursor
  useEffect(() => {
    if (isMobile) return;
    const updateCursor = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    const onEnter = () => setIsMouseInWindow(true);
    const onLeave = () => setIsMouseInWindow(false);

    window.addEventListener('mousemove', updateCursor);
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', updateCursor);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isMobile]);

  // Smooth custom cursor follower interpolation
  useEffect(() => {
    if (isMobile) return;
    let frameId: number;
    const updateFollower = () => {
      setFollowerPos(prev => {
        const dx = mousePos.x - prev.x;
        const dy = mousePos.y - prev.y;
        return {
          x: prev.x + dx * 0.16,
          y: prev.y + dy * 0.16
        };
      });
      frameId = requestAnimationFrame(updateFollower);
    };
    frameId = requestAnimationFrame(updateFollower);
    return () => cancelAnimationFrame(frameId);
  }, [mousePos, isMobile]);

  // Check mobile layouts and preload assets
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Preload product images for lag-free sliding
    IMAGES.forEach((imgObj) => {
      const img = new Image();
      img.src = imgObj.src;
    });

    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // Lock body scroll when showcase modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
      // Trigger flavor charts animation delay
      const t = setTimeout(() => setAnimateBars(true), 250);
      return () => clearTimeout(t);
    } else {
      document.body.style.overflow = '';
      setAnimateBars(false);
    }
  }, [isModalOpen]);

  const navigate = (direction: NavDirection) => {
    if (isAnimating) return;
    setIsAnimating(true);
    audioEngineRef.current.playWoosh();

    setActiveIndex((prev) => {
      if (direction === 'next') {
        return (prev + 1) % ALL_IZEM_PRODUCTS.length;
      } else {
        return (prev + ALL_IZEM_PRODUCTS.length - 1) % ALL_IZEM_PRODUCTS.length;
      }
    });

    setTimeout(() => {
      setIsAnimating(false);
    }, 800);
  };

  const getRoleForIndex = (index: number): 'center' | 'left' | 'right' | 'back' => {
    const len = ALL_IZEM_PRODUCTS.length;
    if (index === activeIndex) return 'center';
    if (index === (activeIndex + len - 1) % len) return 'left';
    if (index === (activeIndex + 1) % len) return 'right';
    return 'back';
  };

  // Category identification helper
  const getActiveCategory = () => {
    if (activeIndex >= 13) return 'ZERO';
    if (activeIndex >= 9) return 'JUICY';
    return 'CLASSIC';
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      if (e.key === 'ArrowLeft') {
        navigate('prev');
      } else if (e.key === 'ArrowRight') {
        navigate('next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnimating, activeIndex, isModalOpen]);

  // Touch handlers for mobile devices swipe controls
  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        navigate('next');
      } else {
        navigate('prev');
      }
    }
    touchStartX.current = null;
  };

  const toggleLike = (index: number) => {
    audioEngineRef.current.playClick();
    setHasLiked(prev => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
    setHeartsCount(prev => {
      const updated = [...prev];
      if (hasLiked[index]) {
        updated[index] -= 1;
      } else {
        updated[index] += 1;
      }
      return updated;
    });
  };

  const handleMouseLeave = () => {
    setCursorHoverType('none');
  };

  // Computed cart total count
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

  // Modal shopping checkout helper
  const handleAddToCart = () => {
    audioEngineRef.current.playFizz();

    setCartItems(prev => {
      const existing = prev.find(item => item.productIndex === activeIndex);
      if (existing) {
        return prev.map(item =>
          item.productIndex === activeIndex
            ? { ...item, qty: item.qty + modalQty }
            : item
        );
      }
      return [...prev, {
        productIndex: activeIndex,
        name: activeProduct.name,
        image: activeProduct.image,
        category: activeProduct.category,
        panel: activeProduct.panel,
        qty: modalQty,
        unitPrice: 100
      }];
    });

    setIsCartAnimating(true);
    setShowConfetti(true);
    setAddedSuccess(true);

    setTimeout(() => {
      setIsCartAnimating(false);
    }, 800);

    setTimeout(() => {
      setAddedSuccess(false);
      setShowConfetti(false);
    }, 3000);
  };

  // Cart item quantity update
  const updateCartItemQty = (productIndex: number, delta: number) => {
    audioEngineRef.current.playClick();
    setCartItems(prev =>
      prev
        .map(item =>
          item.productIndex === productIndex
            ? { ...item, qty: Math.max(0, item.qty + delta) }
            : item
        )
        .filter(item => item.qty > 0)
    );
  };

  // Remove cart item entirely
  const removeCartItem = (productIndex: number) => {
    audioEngineRef.current.playClick();
    setCartItems(prev => prev.filter(item => item.productIndex !== productIndex));
  };

  // Clear entire cart
  const clearCart = () => {
    audioEngineRef.current.playClick();
    setCartItems([]);
  };

  // Active product specifics
  const activeProduct = ALL_IZEM_PRODUCTS[activeIndex];
  const flavorProfile = getFlavorProfile(activeProduct.name, activeProduct.category);

  // Normalize can scales inside modal
  const getModalScaleStyle = (name: string) => {
    if (['IZEM TROPICAL', 'IZEM GRENADE', 'IZEM FRAISE ABRICOT', 'IZEM VANILLE MÛRE'].includes(name)) {
      return 'scale(0.85)';
    }
    if (name.includes('JUICY') || name.includes('ZERO')) {
      return 'scale(1.25)';
    }
    return 'scale(1.1)';
  };

  return (
    <div
      ref={heroContainerRef}
      id="toonhub-hero"
      className="relative w-full overflow-hidden select-none transition-colors duration-[800ms]"
      style={{
        backgroundColor: IMAGES[activeIndex].bg,
        fontFamily: "'Inter', sans-serif",
        cursor: !isMobile && isMouseInWindow ? 'none' : 'default'
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}

      onMouseLeave={handleMouseLeave}
    >
      <div className="relative w-full h-[100vh] overflow-hidden">

        {/* 1. Grain overlay */}
        <div
          id="grain-screen"
          className="absolute inset-0 pointer-events-none z-50 opacity-[0.4]"
          style={{
            backgroundImage: `url("${GRAIN_SVG}")`,
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat'
          }}
        />

        {/* Glowing Ambient Mesh Blobs (Morphing dynamic colors in the background) */}
        <div className="absolute inset-0 pointer-events-none z-1 overflow-hidden">
          <div 
            className="ambient-blob-1 absolute rounded-full blur-[130px] opacity-[0.25] transition-colors duration-[1000ms]"
            style={{
              backgroundColor: IMAGES[activeIndex].panel,
              width: '45vw',
              height: '45vw',
              top: '-10%',
              left: '10%',
            }}
          />
          <div 
            className="ambient-blob-2 absolute rounded-full blur-[150px] opacity-[0.22] transition-colors duration-[1000ms]"
            style={{
              backgroundColor: IMAGES[activeIndex].bg,
              width: '50vw',
              height: '50vw',
              bottom: '-15%',
              right: '5%',
            }}
          />
          <div 
            className="ambient-blob-3 absolute rounded-full blur-[130px] opacity-[0.25] transition-colors duration-[1000ms]"
            style={{
              backgroundColor: IMAGES[activeIndex].panel,
              width: '35vw',
              height: '35vw',
              top: '30%',
              right: '25%',
            }}
          />
        </div>

        {/* Brand Header Line */}
        <header className="absolute top-0 left-0 right-0 z-[60] px-4 sm:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              id="brand-logo"
              className="text-white text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
              onMouseEnter={() => setCursorHoverType('hover')}
              onMouseLeave={() => setCursorHoverType('none')}
              onClick={() => {
                if (!isAnimating) {
                  audioEngineRef.current.playClick();
                  setIsAnimating(true);
                  setActiveIndex(0);
                  setTimeout(() => setIsAnimating(false), 800);
                }
              }}
            >
              IZEM ENERGY
            </span>
            <div className="hidden sm:inline-flex items-center bg-white/10 px-2 py-0.5 rounded text-[10px] text-white/90 font-mono tracking-wider ml-2">
              IFRI
            </div>
          </div>

          {/* Desktop Central Menu links (Filtered to quick jump) */}
          <nav className="flex items-center gap-3 sm:gap-8 text-[9px] sm:text-[11px] font-semibold text-white/80 tracking-[0.12em] sm:tracking-[0.15em] uppercase overflow-x-auto no-scrollbar max-w-[45%] sm:max-w-none whitespace-nowrap py-1">
            {FIGURINE_DETAILS.map((detail, idx) => (
              <button
                key={idx}
                onMouseEnter={() => setCursorHoverType('hover')}
                onMouseLeave={() => setCursorHoverType('none')}
                onClick={() => {
                  if (idx !== activeIndex && !isAnimating) {
                    audioEngineRef.current.playClick();
                    setIsAnimating(true);
                    setActiveIndex(idx);
                    setTimeout(() => setIsAnimating(false), 800);
                  }
                }}
                className={`transition-all duration-300 relative py-1 hover:text-white cursor-pointer ${idx === activeIndex ? 'text-white' : 'text-white/20'}`}
              >
                {detail.giantText}
                {idx === activeIndex && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full transition-all duration-300"
                    style={{ backgroundColor: IMAGES[activeIndex].panel }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Top Right Actions */}
          <div className="flex items-center gap-3">
            {/* Audio Synthesis Toggle */}
            <button
              id="sound-toggle"
              onClick={() => {
                setIsMuted(!isMuted);
                audioEngineRef.current.playClick();
              }}
              onMouseEnter={() => setCursorHoverType('volume')}
              onMouseLeave={() => setCursorHoverType('none')}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-white hover:bg-white/20 transition-all duration-200 cursor-pointer"
              title={isMuted ? "Unmute Sound FX" : "Mute Sound FX"}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-white/90" />
                  <span className="text-[10px] uppercase tracking-wider font-mono hidden sm:inline">SOUND OFF</span>
                </>
              ) : (
                <>
                  <div className="flex items-end gap-[2px] h-3 w-3 sm:w-4">
                    <div className="w-[1.5px] bg-white rounded-full animate-bounce [animation-duration:0.6s]" style={{ height: '100%' }} />
                    <div className="w-[1.5px] bg-white rounded-full animate-bounce [animation-duration:0.4s]" style={{ height: '60%', animationDelay: '0.15s' }} />
                    <div className="w-[1.5px] bg-white rounded-full animate-bounce [animation-duration:0.5s]" style={{ height: '80%', animationDelay: '0.3s' }} />
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-mono hidden sm:inline">SOUND ON</span>
                </>
              )}
            </button>

            <button
              id="wishlist-trigger"
              onClick={() => toggleLike(activeIndex)}
              onMouseEnter={() => setCursorHoverType('like')}
              onMouseLeave={() => setCursorHoverType('none')}
              className="group flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-white hover:bg-white/20 transition-all duration-200 cursor-pointer"
            >
              <Heart
                className={`w-3.5 h-3.5 transition-transform duration-300 ${hasLiked[activeIndex] ? 'fill-white scale-110 text-white' : 'text-white/90 group-hover:scale-110'}`}
              />
              <span className="font-mono text-[11px]">{heartsCount[activeIndex]}</span>
            </button>

            <button
              id="cart-trigger"
              onClick={() => {
                audioEngineRef.current.playClick();
                setIsCartOpen(prev => !prev);
              }}
              onMouseEnter={() => setCursorHoverType('hover')}
              onMouseLeave={() => setCursorHoverType('none')}
              className={`w-8 h-8 rounded-full bg-white text-gray-900 flex items-center justify-center cursor-pointer relative ${
                isCartAnimating ? 'animate-bounce' : 'transition-transform duration-200 hover:scale-[1.08] active:scale-95'
              }`}
              title="View Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-scale-up">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Left Sidebar Category switcher */}
        <div 
          id="sidebar-category-switcher"
          className="absolute left-2.5 sm:left-8 top-1/2 -translate-y-1/2 z-[60] flex flex-col gap-3 sm:gap-6 scale-75 sm:scale-100 origin-left"
        >
          <div className="hidden sm:block h-[50px] w-[1px] bg-white/10 mx-auto mb-1" />
          {CATEGORIES.map(cat => {
            const isActive = getActiveCategory() === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  if (!isAnimating) {
                    audioEngineRef.current.playClick();
                    setIsAnimating(true);
                    setActiveIndex(cat.startIndex);
                    setTimeout(() => setIsAnimating(false), 800);
                  }
                }}
                onMouseEnter={() => setCursorHoverType('hover')}
                onMouseLeave={() => setCursorHoverType('none')}
                className="group flex items-center gap-2 sm:gap-3 text-left focus:outline-none cursor-pointer"
              >
                <div 
                  className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full border border-white/40 transition-all duration-300 flex items-center justify-center"
                  style={{
                    borderColor: isActive ? IMAGES[activeIndex].panel : 'rgba(255,255,255,0.25)',
                    backgroundColor: isActive ? IMAGES[activeIndex].panel : 'transparent',
                    boxShadow: isActive ? `0 0 10px ${IMAGES[activeIndex].panel}` : 'none'
                  }}
                >
                  {isActive && <div className="w-0.5 sm:w-1 h-0.5 sm:h-1 bg-white rounded-full" />}
                </div>
                <span 
                  className="text-[8px] sm:text-[9px] font-bold tracking-[0.2em] uppercase transition-all duration-300"
                  style={{
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.25)',
                    transform: isActive ? 'translateX(2px)' : 'translateX(0px)'
                  }}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
          <div className="hidden sm:block h-[50px] w-[1px] bg-white/10 mx-auto mt-1" />
        </div>

        {/* 2. Giant ghost text (Name reveals with visual sliding typography) */}
        <div
          id="ghost-text-container"
          className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none z-2"
          style={{ top: '18%' }}
        >
          <h1
            id="giant-ghost-title"
            className="font-display font-[900] text-white uppercase text-center whitespace-nowrap transition-transform duration-[800ms]"
            style={{
              fontSize: 'clamp(90px, 28vw, 380px)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
              textShadow: '0 10px 40px rgba(0,0,0,0.06)',
            }}
          >
            {FIGURINE_DETAILS[activeIndex].giantText}
          </h1>
        </div>

        {/* Action Info overlay on right-center */}
        <div
          id="character-side-specs"
          className="absolute right-2.5 sm:right-8 top-[32%] sm:top-[38%] z-[40] bg-white/5 backdrop-blur-lg p-3 sm:p-5 rounded-xl border border-white/10 max-w-[130px] sm:max-w-[200px] text-white animate-fade-in transition-all duration-500 shadow-xl scale-[0.8] sm:scale-100 origin-right"
        >
          <div className="flex items-center gap-1 sm:gap-1.5 text-[8px] sm:text-[9px] font-bold text-white/50 uppercase tracking-widest mb-1">
            <Hexagon className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-spin" style={{ animationDuration: '6s', color: IMAGES[activeIndex].panel }} />
            Product Stats
          </div>
          <p className="text-xs sm:text-sm font-bold tracking-tight mb-0.5 truncate">{FIGURINE_DETAILS[activeIndex].name}</p>
          <p className="text-[8px] sm:text-[10px] text-white/60 font-mono mb-2 sm:mb-3">{FIGURINE_DETAILS[activeIndex].spec}</p>
          <div className="space-y-1.5 sm:space-y-2 text-[8px] sm:text-[9px] font-bold tracking-wider uppercase">
            <div>
              <div className="flex justify-between text-white/60 mb-0.5">
                <span>Energy</span>
                <span>{FIGURINE_DETAILS[activeIndex].stats.energy}%</span>
              </div>
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${FIGURINE_DETAILS[activeIndex].stats.energy}%`, backgroundColor: IMAGES[activeIndex].panel }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-white/60 mb-0.5">
                <span>Focus</span>
                <span>{FIGURINE_DETAILS[activeIndex].stats.focus}%</span>
              </div>
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${FIGURINE_DETAILS[activeIndex].stats.focus}%`, backgroundColor: IMAGES[activeIndex].panel }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-white/60 mb-0.5">
                <span>Hydrate</span>
                <span>{FIGURINE_DETAILS[activeIndex].stats.hydrate}%</span>
              </div>
              <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${FIGURINE_DETAILS[activeIndex].stats.hydrate}%`, backgroundColor: IMAGES[activeIndex].panel }} />
              </div>
            </div>
          </div>
          <button 
            onClick={() => {
              audioEngineRef.current.playClick();
              setIsModalOpen(true);
            }}
            onMouseEnter={() => setCursorHoverType('hover')}
            onMouseLeave={() => setCursorHoverType('none')}
            className="mt-3 sm:mt-4 w-full flex items-center justify-center gap-1 bg-white/10 hover:bg-white/20 border border-white/10 text-[9px] sm:text-[10px] font-bold tracking-wider uppercase py-1 sm:py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Details
          </button>
        </div>

        {/* 4. Carousel Area */}
        <div
          id="figurines-carousel"
          className="absolute inset-0 z-3"
        >
          {IMAGES.map((img, index) => {
            const role = getRoleForIndex(index);

            // Apply scale, placement, blur and offset per guidelines
            const roleStyle: CSSProperties = {
              position: 'absolute',
              aspectRatio: '0.5 / 1',
              left: role === 'center' ? '50%'
                : role === 'left' ? '25%'
                : role === 'right' ? '75%'
                : '50%',
              bottom: role === 'center' ? '8%'
                : role === 'left' ? '32%'
                : role === 'right' ? '32%'
                : '35%',
              height: role === 'center' ? '82%'
                : role === 'left' ? '45%'
                : role === 'right' ? '45%'
                : '25%',
              transform: role === 'center' ? `translateX(-50%) scale(1)`
                : role === 'left' || role === 'right' ? 'translateX(-50%) scale(1)'
                : 'translateX(-50%) scale(0.8)',
              filter: role === 'center' ? 'blur(0px)' 
                : role === 'left' || role === 'right' ? 'blur(3px)' 
                : 'blur(10px)',
              opacity: role === 'center' ? 1 
                : role === 'left' || role === 'right' ? 0.6 
                : 0,
              zIndex: role === 'center' ? 20
                : role === 'left' || role === 'right' ? 10
                  : 5,
              transition: 'all 800ms cubic-bezier(0.16, 1, 0.3, 1)',
              willChange: 'transform, filter, opacity, left, bottom, height',
            };

            return (
              <div
                key={index}
                style={roleStyle}
                onClick={() => {
                  if (isAnimating) return;
                  if (role === 'left') {
                    navigate('prev');
                  } else if (role === 'right') {
                    navigate('next');
                  } else if (role === 'center') {
                    // Quick can shake visual feedback
                    audioEngineRef.current.playFizz();
                  }
                }}
                onMouseEnter={() => {
                  if (role === 'center') setCursorHoverType('drag');
                  else if (role === 'left' || role === 'right') setCursorHoverType('hover');
                }}
                onMouseLeave={() => setCursorHoverType('none')}
                className={`group/item ${role === 'left' || role === 'right' ? 'cursor-pointer' : ''}`}
              >
                {/* Visual shadow backdrop glow in center or active state */}
                {role === 'center' && (
                  <>
                    <div
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[85%] h-[40%] rounded-full blur-[50px] opacity-[0.45] pointer-events-none transition-colors duration-500 z-0"
                      style={{ backgroundColor: img.panel }}
                    />
                    {/* Specialized dynamic flavor particles */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" style={{ maskImage: 'linear-gradient(to bottom, black 40%, transparent 95%)', WebkitMaskImage: 'linear-gradient(to bottom, black 40%, transparent 95%)' }}>
                      {particles.map(p => {
                        let inner = null;
                        let pClass = "particle-bubble";
                        if (p.type === 'spark') {
                          pClass = "particle-spark";
                          inner = (
                            <svg viewBox="0 0 24 24" className="w-full h-full opacity-70" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                              <line x1="12" y1="2" x2="12" y2="22" />
                              <line x1="2" y1="12" x2="22" y2="12" />
                            </svg>
                          );
                        } else if (p.type === 'leaf') {
                          pClass = "particle-leaf";
                          inner = (
                            <svg viewBox="0 0 24 24" className="w-full h-full opacity-60" fill="currentColor">
                              <path d="M17 8c.3-1.6.5-2.7.5-3.3C17.5 3 15 2 13 2c-3.6 0-8 4.4-8 8 0 1.2.4 2.3 1 3.2L3 21l8-3c.8.6 1.8 1 2.8 1 3.6 0 7.8-4.4 7.8-8 0-.4-.1-.8-.2-1.2L17 8z" />
                            </svg>
                          );
                        } else if (p.type === 'zero') {
                          pClass = "particle-zero";
                          inner = <span className="font-display font-extrabold text-[10px] select-none opacity-50">0</span>;
                        } else {
                          inner = <div className="w-full h-full rounded-full border border-white/20 bg-white/20 backdrop-blur-[0.5px]" />;
                        }

                        return (
                          <div
                            key={p.id}
                            className={`absolute pointer-events-none ${pClass}`}
                            style={{
                              left: p.left,
                              bottom: '12%',
                              width: p.size,
                              height: p.size,
                              color: img.panel,
                              '--bubble-duration': p.duration,
                              '--bubble-drift': p.drift,
                            } as CSSProperties}
                          >
                            {inner}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* 2D flat can container */}
                <div
                  className="relative flex items-end justify-center w-full h-full"
                >
                  {/* Calibrated inline scale container to preserve user sizes */}
                  <div style={{ 
                    width: '100%', 
                    height: '100%', 
                    transformOrigin: 'bottom center', 
                    transform: (function() {
                      const name = FIGURINE_DETAILS[index].name;
                      if (['IZEM TROPICAL', 'IZEM GRENADE', 'IZEM FRAISE ABRICOT', 'IZEM VANILLE MÛRE'].includes(name)) {
                        return 'scale(0.52)'; // Highly unpadded cans
                      }
                      if (name.includes('JUICY') || name.includes('ZERO')) {
                        return 'scale(1.4)'; // Padded PET bottles
                      }
                      return 'scale(1.15)'; // Classic standard cans
                    })()
                  }}>
                    <img
                      src={img.src}
                      alt={FIGURINE_DETAILS[index].name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        objectPosition: 'bottom center',
                        filter: 'drop-shadow(0px 15px 25px rgba(0,0,0,0.45))'
                      }}
                      draggable="false"
                      className="transition-transform duration-[800ms] group-hover/item:scale-[1.05] cursor-grab active:cursor-grabbing"
                    />
                  </div>
                </div>

                {/* Optional category tag when in center */}
                {role === 'center' && (
                  <div className="absolute top-[35%] left-1/2 -translate-x-1/2 bg-black/35 backdrop-blur-md border border-white/15 text-white rounded-full px-2 py-0.5 sm:px-3 sm:py-1 text-[8px] sm:text-[9px] font-bold tracking-widest uppercase animate-fade-in pointer-events-none z-30 whitespace-nowrap">
                    {FIGURINE_DETAILS[index].category}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 5. Bottom-left text + nav buttons */}
        <div
          id="navigation-panel"
          className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24 z-[60] text-white max-w-[320px]"
        >
          {/* Active slide progress indicator using theme configuration colors */}
          <div className="flex items-center gap-2 mb-3">
            {IMAGES.map((_, i) => (
              <button
                key={i}
                onMouseEnter={() => setCursorHoverType('hover')}
                onMouseLeave={() => setCursorHoverType('none')}
                onClick={() => {
                  if (i !== activeIndex && !isAnimating) {
                    audioEngineRef.current.playClick();
                    setIsAnimating(true);
                    setActiveIndex(i);
                    setTimeout(() => setIsAnimating(false), 800);
                  }
                }}
                className="h-[3px] rounded-full transition-all duration-[800ms] cursor-pointer"
                style={{
                  width: i === activeIndex ? '28px' : '8px',
                  backgroundColor: i === activeIndex ? IMAGES[activeIndex].panel : 'rgba(255,255,255,0.25)',
                }}
                title={`Go to item ${i + 1}`}
              />
            ))}
            <span className="text-[10px] text-white/55 font-mono tracking-wider ml-1">
              {(activeIndex + 1).toString().padStart(2, '0')} / {ALL_IZEM_PRODUCTS.length.toString().padStart(2, '0')}
            </span>
          </div>

          <h2
            id="heading-figurines"
            className="font-bold uppercase tracking-widest text-white text-base sm:text-[22px]"
            style={{
              marginBottom: '0.75rem',
              letterSpacing: '0.02em',
              opacity: 1.25
            }}
          >
           IZEM PREMIUM ENERGY
          </h2>

          <p
            id="description-figurines"
            className="block text-[11px] sm:text-sm text-white/80 leading-[1.5] sm:leading-[1.6] mb-3 sm:mb-5 font-normal max-w-[240px] sm:max-w-none"
          >
            {FIGURINE_DETAILS[activeIndex].description}
          </p>

          {/* Navigation Controls */}
          <div className="flex items-center gap-4">
            <button
              id="nav-btn-prev"
              onClick={() => navigate('prev')}
              disabled={isAnimating}
              onMouseEnter={() => setCursorHoverType('hover')}
              onMouseLeave={() => setCursorHoverType('none')}
              style={{
                background: 'transparent',
                border: '2px solid white',
              }}
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full text-white flex items-center justify-center transition-all duration-150 hover:scale-[1.08] hover:bg-white/10 active:scale-95 disabled:opacity-50 cursor-pointer"
              aria-label="Previous Character"
            >
              <ArrowLeft className="w-[24px] h-[24px] sm:w-[26px] sm:h-[26px]" strokeWidth={2.25} />
            </button>

            <button
              id="nav-btn-next"
              onClick={() => navigate('next')}
              disabled={isAnimating}
              onMouseEnter={() => setCursorHoverType('hover')}
              onMouseLeave={() => setCursorHoverType('none')}
              style={{
                background: 'transparent',
                border: '2px solid white',
              }}
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full text-white flex items-center justify-center transition-all duration-150 hover:scale-[1.08] hover:bg-white/10 active:scale-95 disabled:opacity-50 cursor-pointer"
              aria-label="Next Character"
            >
              <ArrowRight className="w-[24px] h-[24px] sm:w-[26px] sm:h-[26px]" strokeWidth={2.25} />
            </button>
          </div>
        </div>

        {/* 6. Bottom-right link "DISCOVER IT" */}
        <div
          id="discover-panel"
          className="absolute bottom-6 right-4 sm:bottom-20 sm:right-10 z-[60]"
        >
          <a
            id="discover-link"
            href="#discover"
            style={{
              fontSize: 'clamp(20px, 4vw, 56px)',
              fontWeight: 400,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              textDecoration: 'none'
            }}
            className="group flex items-center gap-2 sm:gap-4 font-display text-white opacity-[0.95] hover:opacity-100 transition-opacity duration-200 uppercase"
            onClick={(e) => {
              e.preventDefault();
              audioEngineRef.current.playClick();
              setIsModalOpen(true);
            }}
            onMouseEnter={() => setCursorHoverType('hover')}
            onMouseLeave={() => setCursorHoverType('none')}
          >
            DISCOVER IT
            <ArrowRight
              className="w-5 h-5 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:translate-x-3"
              strokeWidth={2.25}
            />
          </a>
        </div>

      </div>

      {/* Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsCartOpen(false)}
          />
          
          {/* Cart Panel */}
          <div 
            className="relative w-full max-w-[420px] h-full bg-zinc-950/95 backdrop-blur-2xl border-l border-white/10 flex flex-col shadow-2xl"
            style={{ animation: 'slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            {/* Cart Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-white" />
                <h3 className="text-lg font-extrabold text-white uppercase tracking-wider">
                  Your Cart
                </h3>
                {cartCount > 0 && (
                  <span className="bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'}
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  audioEngineRef.current.playClick();
                  setIsCartOpen(false);
                }}
                onMouseEnter={() => setCursorHoverType('hover')}
                onMouseLeave={() => setCursorHoverType('none')}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto modal-scroll p-4 space-y-3">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-20">
                  <ShoppingBag className="w-16 h-16 text-white/10 mb-4" />
                  <p className="text-white/40 text-sm font-medium mb-1">Your cart is empty</p>
                  <p className="text-white/20 text-xs">Add products from the carousel to get started</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div 
                    key={item.productIndex}
                    className="group bg-white/5 border border-white/8 rounded-xl p-4 flex gap-4 items-center hover:bg-white/8 transition-all duration-200"
                  >
                    {/* Product Thumbnail */}
                    <div 
                      className="w-16 h-20 flex-shrink-0 rounded-lg overflow-hidden flex items-center justify-center relative"
                      style={{ backgroundColor: `${item.panel}15` }}
                    >
                      <div 
                        className="absolute inset-0 opacity-20 blur-[10px]" 
                        style={{ backgroundColor: item.panel }}
                      />
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-contain relative z-10 p-1"
                        style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[9px] font-bold tracking-[0.15em] uppercase mb-0.5" style={{ color: item.panel }}>
                            {item.category}
                          </p>
                          <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
                        </div>
                        <button
                          onClick={() => removeCartItem(item.productIndex)}
                          onMouseEnter={() => setCursorHoverType('hover')}
                          onMouseLeave={() => setCursorHoverType('none')}
                          className="flex-shrink-0 w-7 h-7 rounded-full bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-400 hover:text-red-300 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Qty Controls + Price */}
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center bg-zinc-900 border border-white/10 rounded-lg overflow-hidden h-8">
                          <button
                            onClick={() => updateCartItemQty(item.productIndex, -1)}
                            onMouseEnter={() => setCursorHoverType('hover')}
                            onMouseLeave={() => setCursorHoverType('none')}
                            className="w-8 h-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 cursor-pointer transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-white text-xs select-none">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateCartItemQty(item.productIndex, 1)}
                            onMouseEnter={() => setCursorHoverType('hover')}
                            onMouseLeave={() => setCursorHoverType('none')}
                            className="w-8 h-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 cursor-pointer transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-white">{item.qty * item.unitPrice}</span>
                          <span className="text-[10px] font-bold text-white/50 ml-1">DZD</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer — Total & Actions */}
            {cartItems.length > 0 && (
              <div className="border-t border-white/10 p-6 space-y-4">
                {/* Order Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-white/50">
                    <span>Subtotal ({cartCount} items)</span>
                    <span className="font-mono">{cartTotal} DZD</span>
                  </div>
                  <div className="flex justify-between text-xs text-white/50">
                    <span>Shipping</span>
                    <span className="font-mono text-green-400">Free</span>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">Total</span>
                    <div>
                      <span className="text-2xl font-extrabold text-white">{cartTotal}</span>
                      <span className="text-xs font-bold text-white/60 ml-1">DZD</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <button
                  onClick={() => {
                    audioEngineRef.current.playFizz();
                    setShowConfetti(true);
                    setTimeout(() => setShowConfetti(false), 3000);
                  }}
                  onMouseEnter={() => setCursorHoverType('hover')}
                  onMouseLeave={() => setCursorHoverType('none')}
                  className="w-full h-12 bg-white text-black font-bold text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Confirm Order
                </button>
                <button
                  onClick={clearCart}
                  onMouseEnter={() => setCursorHoverType('hover')}
                  onMouseLeave={() => setCursorHoverType('none')}
                  className="w-full h-9 bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 font-bold text-[10px] uppercase tracking-widest rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Clear Cart
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-2xl transition-all duration-500 overflow-y-auto p-4 sm:p-8">
          
          {/* Programmatic Canvas Confetti Burst on Checkout success */}
          {showConfetti && <CanvasConfetti />}

          <div className="relative w-full max-w-5xl bg-zinc-950/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl animate-scale-up">
            
            {/* Modal Exit */}
            <button
              onClick={() => {
                audioEngineRef.current.playClick();
                setIsModalOpen(false);
              }}
              onMouseEnter={() => setCursorHoverType('hover')}
              onMouseLeave={() => setCursorHoverType('none')}
              className="absolute top-4 right-4 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer z-[110]"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Side: Product visualization showcase */}
            <div className="w-full md:w-[40%] bg-gradient-to-b from-white/5 to-transparent flex flex-col items-center justify-center p-8 relative min-h-[320px] md:min-h-0 border-b md:border-b-0 md:border-r border-white/10">
              <div 
                className="absolute inset-0 opacity-15 blur-[60px] rounded-full pointer-events-none" 
                style={{ backgroundColor: activeProduct.panel }}
              />
              <span className="absolute top-4 left-6 text-[9px] font-mono tracking-widest text-white/40 uppercase">
                {activeProduct.category}
              </span>
              <div 
                style={{ transform: getModalScaleStyle(activeProduct.name) }}
                className="relative z-10 w-[180px] h-[340px] flex items-end justify-center transition-transform duration-500"
              >
                <img 
                  src={activeProduct.image} 
                  alt={activeProduct.name}
                  className="w-full h-full object-contain filter drop-shadow-[0px_20px_35px_rgba(0,0,0,0.6)]" 
                />
              </div>
            </div>

            {/* Right Side: Showcase Specs, ingredients details & interactive pre-order checkout */}
            <div className="w-full md:w-[60%] p-6 sm:p-10 flex flex-col justify-between overflow-y-auto modal-scroll max-h-[85vh]">
              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase" style={{ color: activeProduct.panel }}>
                  IZEM Energy Drink
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold uppercase text-white mt-1 mb-2 tracking-tight">
                  {activeProduct.name}
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-normal mb-6">
                  {activeProduct.description}
                </p>

                <hr className="border-white/10 mb-6" />

                {/* Flavor Profile Chart */}
                <h4 className="text-xs font-bold uppercase tracking-wider text-white/90 mb-4 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: activeProduct.panel }} /> Flavor Metrics Profile
                </h4>
                <div className="space-y-3 mb-8">
                  <div>
                    <div className="flex justify-between text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
                      <span>Sweetness</span>
                      <span>{flavorProfile.sweetness}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: animateBars ? `${flavorProfile.sweetness}%` : '0%', 
                          backgroundColor: activeProduct.panel 
                        }} 
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
                      <span>Acidity / Sourness</span>
                      <span>{flavorProfile.acidity}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: animateBars ? `${flavorProfile.acidity}%` : '0%', 
                          backgroundColor: activeProduct.panel 
                        }} 
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
                      <span>Carbonation / Fizz</span>
                      <span>{flavorProfile.fizz}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: animateBars ? `${flavorProfile.fizz}%` : '0%', 
                          backgroundColor: activeProduct.panel 
                        }} 
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
                      <span>Energy Level Boost</span>
                      <span>{flavorProfile.energy}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: animateBars ? `${flavorProfile.energy}%` : '0%', 
                          backgroundColor: activeProduct.panel 
                        }} 
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
                      <span>Natural Fruit Juice</span>
                      <span>{flavorProfile.fruit}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: animateBars ? `${flavorProfile.fruit}%` : '0%', 
                          backgroundColor: activeProduct.panel 
                        }} 
                      />
                    </div>
                  </div>
                </div>

                <hr className="border-white/10 mb-6" />

                {/* Key active ingredients Tooltips */}
                <h4 className="text-xs font-bold uppercase tracking-wider text-white/90 mb-3">Key Ingredients</h4>
                <div className="flex flex-wrap gap-2 mb-8">
                  {['Guarana Extract', 'Taurine (0.4%)', 'B-Vitamins (B3, B5, B6, B12)', 'Natural Caffeine', 'Ifri Mineral Water'].map((ing, idx) => (
                    <span 
                      key={idx} 
                      className="text-[10px] font-bold text-white/80 bg-white/5 border border-white/10 rounded-full px-3 py-1 hover:border-white/30 transition-all duration-200"
                    >
                      {ing}
                    </span>
                  ))}
                </div>

                {/* Nutritional Data Table */}
                <h4 className="text-xs font-bold uppercase tracking-wider text-white/90 mb-3">Nutrition Facts (per 100ml)</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/5 border border-white/10 rounded-xl p-4 mb-8 text-[11px]">
                  <div>
                    <div className="text-white/40 mb-0.5">Energy</div>
                    <div className="font-mono font-bold text-white">
                      {activeProduct.category === 'IZEM ZERO' ? '3 Kcal / 13 kJ' : '42 Kcal / 178 kJ'}
                    </div>
                  </div>
                  <div>
                    <div className="text-white/40 mb-0.5">Sugars</div>
                    <div className="font-mono font-bold text-white">
                      {activeProduct.category === 'IZEM ZERO' ? '0 g' : activeProduct.category === 'IZEM JUICY' ? '9.6 g' : '10.2 g'}
                    </div>
                  </div>
                  <div>
                    <div className="text-white/40 mb-0.5">Caffeine</div>
                    <div className="font-mono font-bold text-white">32 mg</div>
                  </div>
                  <div>
                    <div className="text-white/40 mb-0.5">Sodium</div>
                    <div className="font-mono font-bold text-white">0.05 g</div>
                  </div>
                </div>
              </div>

              {/* Checkout Interactive Action panel */}
              <div className="bg-white/5 border border-white/10 p-5 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Suggested retail price</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-2xl font-extrabold text-white">150</span>
                    <span className="text-xs font-bold text-white/60">DZD</span>
                  </div>
                </div>

                {/* Interactive Qty Selector & Order Button */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center bg-zinc-900 border border-white/10 rounded-lg overflow-hidden h-11">
                    <button
                      onClick={() => {
                        audioEngineRef.current.playClick();
                        setModalQty(prev => Math.max(1, prev - 1));
                      }}
                      className="w-10 h-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-mono font-bold text-white text-sm select-none">
                      {modalQty}
                    </span>
                    <button
                      onClick={() => {
                        audioEngineRef.current.playClick();
                        setModalQty(prev => prev + 1);
                      }}
                      className="w-10 h-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={addedSuccess}
                    className="flex-1 sm:flex-none h-11 px-6 rounded-lg text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:scale-[1.03] active:scale-95 disabled:opacity-50"
                    style={{ backgroundColor: addedSuccess ? '#10B981' : '#FFFFFF', color: addedSuccess ? '#FFFFFF' : '#000000' }}
                  >
                    {addedSuccess ? (
                      <>
                        <Check className="w-4 h-4 animate-scale-up" /> Added Success!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> Pre-Order Now
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Immersive Custom Follower Fluid Cursor */}
      {!isMobile && (
        <>
          <div 
            className="custom-cursor pointer-events-none transition-[opacity] duration-300"
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
              opacity: isMouseInWindow ? 1 : 0
            }}
          />
          <div 
            className="custom-cursor-follower pointer-events-none transition-[opacity] duration-300"
            style={{
              left: `${followerPos.x}px`,
              top: `${followerPos.y}px`,
              opacity: isMouseInWindow ? 1 : 0,
              width: cursorHoverType === 'drag' ? '70px' 
                : cursorHoverType === 'hover' ? '50px'
                : cursorHoverType === 'like' ? '45px'
                : cursorHoverType === 'click' ? '45px'
                : cursorHoverType === 'volume' ? '65px'
                : '32px',
              height: cursorHoverType === 'drag' ? '70px' 
                : cursorHoverType === 'hover' ? '50px'
                : cursorHoverType === 'like' ? '45px'
                : cursorHoverType === 'click' ? '45px'
                : cursorHoverType === 'volume' ? '65px'
                : '32px',
              borderColor: cursorHoverType === 'hover' ? IMAGES[activeIndex].panel 
                : cursorHoverType === 'like' ? 'rgba(233,30,99,0.8)' 
                : 'rgba(255,255,255,0.4)',
              backgroundColor: cursorHoverType === 'drag' ? 'rgba(255, 255, 255, 0.95)'
                : cursorHoverType === 'like' ? 'rgba(233, 30, 99, 0.95)'
                : cursorHoverType === 'volume' ? 'rgba(255, 255, 255, 0.95)'
                : 'transparent',
              color: cursorHoverType === 'drag' || cursorHoverType === 'volume' ? '#000' 
                : cursorHoverType === 'like' ? '#fff' 
                : 'transparent',
              transform: `translate(-50%, -50%) scale(${cursorHoverType !== 'none' ? 1.15 : 1})`,
            }}
          >
            {cursorHoverType === 'drag' && 'SHAKE'}
            {cursorHoverType === 'like' && '♥'}
            {cursorHoverType === 'volume' && (isMuted ? 'PLAY' : 'MUTE')}
          </div>
        </>
      )}

    </div>
  );
}

// Lightweight canvas confetti engine component
function CanvasConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationFrameId: number;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    const colors = [
      '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', 
      '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', 
      '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'
    ];
    
    // Burst particles from center bottom
    const particles = Array.from({ length: 110 }).map(() => ({
      x: width / 2,
      y: height - 100,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() * -14) - 6,
      r: Math.random() * 5 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      decay: Math.random() * 0.015 + 0.015,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 8
    }));
    
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity
        p.vx *= 0.98; // air resistance friction
        p.opacity -= p.decay;
        p.rotation += p.rotationSpeed;
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
        ctx.restore();
      });
      
      const activeParticles = particles.filter(p => p.opacity > 0);
      if (activeParticles.length > 0) {
        animationFrameId = requestAnimationFrame(render);
      }
    };
    
    render();
    
    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[120]" />;
}
