import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft } from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { Language } from '../types';

interface SpotlightTourProps {
  lang: Language;
  firstGameId: string | null;
  onSetDemoPlayerCount: (count: number) => void;
  onPulseDemoFavorite: (gameId: string, active: boolean | null) => void;
  onComplete: () => void;
}

interface TourSlide {
  id: number;
  titleHe: string;
  textHe: string;
  titleEn: string;
  textEn: string;
  targetType:
    | 'none'
    | 'slider'
    | 'filters'
    | 'surprise'
    | 'card'
    | 'heart'
    | 'plus'
    | 'stats'
    | 'add'
    | 'settings';
  radius: number;
}

const SPOTLIGHT_PAD = 8;

const SLIDES: TourSlide[] = [
  {
    id: 1,
    titleHe: "חצי שנה שמח צ'ופי!",
    textHe:
      'אני יודעת שאתה משחק המון קלפים עכשיו, אז אני באתי לנסות לעזור לך לגוון במשחקים וכמובן לשמור סטטיסטיקות כמו שאתה אוהב 3>',
    titleEn: 'Happy 6 Months, Chupi!',
    textEn:
      "I know you're playing tons of card games lately, so I built this to help you mix things up and track all the stats just the way you like 3>",
    targetType: 'none',
    radius: 28,
  },
  {
    id: 2,
    titleHe: 'אז איך האפליקציה עובדת?',
    textHe:
      'אתה מסמן בציר כמה חברים משחקים ולמטה מופיעים לך המשחקים שמתאימים לכמות המשתתפים הזאת',
    titleEn: 'So how does the app work?',
    textEn:
      'Slide to pick how many friends are playing, and the games that fit your group appear right below',
    targetType: 'slider',
    radius: 18,
  },
  {
    id: 3,
    titleHe: 'אז איך האפליקציה עובדת?',
    textHe: 'פה אתה יכול לסנן את המשחקים לפי אורך המשחק וקטגוריה!',
    titleEn: 'So how does the app work?',
    textEn: 'Here you can filter games by game length and category!',
    targetType: 'filters',
    radius: 16,
  },
  {
    id: 4,
    titleHe: 'אז איך האפליקציה עובדת?',
    textHe:
      'אם אתה לא יודע מה לבחור, תלחץ על הכפתור הזה והאפליקציה תבחר בשבילך!',
    titleEn: 'So how does the app work?',
    textEn:
      'Not sure what to pick? Tap this button and the app will randomly choose a game for you!',
    targetType: 'surprise',
    radius: 18,
  },
  {
    id: 5,
    titleHe: 'המשחקים',
    textHe: 'לחץ על הכרטיס של המשחק כדי לפתוח את ההסבר המלא',
    titleEn: 'The Games',
    textEn: 'Tap any game card to open the full rules and setup guide',
    targetType: 'card',
    radius: 28,
  },
  {
    id: 6,
    titleHe: 'המשחקים',
    textHe: 'סמן בלב משחק אם אהבת אותו 3>',
    titleEn: 'The Games',
    textEn: 'Tap the heart to favorite a game you loved 3>',
    targetType: 'heart',
    radius: 16,
  },
  {
    id: 7,
    titleHe: 'המשחקים',
    textHe:
      'לחץ על הפלוס כדי להוסיף סטטיסטיקה על משתתפים ומנצחים, ובשביל לעקוב בלייב אחרי הניקוד במשחק!',
    titleEn: 'The Games',
    textEn:
      'Tap the plus button to log players and winners, and to track the score live while you play!',
    targetType: 'plus',
    radius: 16,
  },
  {
    id: 7,
    titleHe: 'סטטיסטיקות!',
    textHe: 'כל משחק וכל ניצחון ישמרו פה בפורמטים שאתה אוהב 3>',
    titleEn: 'Statistics!',
    textEn:
      'Every match and every victory is tracked right here in the charts you love 3>',
    targetType: 'stats',
    radius: 16,
  },
  {
    id: 8,
    titleHe: 'הוספת משחקים',
    textHe:
      'אם אתה לומד משחקים חדשים, או משחק משחקים שלא מופיעים פה, אתה יכול להוסיף אותם לאפליקציה בעצמך!',
    titleEn: 'Add New Games',
    textEn:
      'Learned a new card game or want to add a house favorite? You can add it to the app yourself anytime!',
    targetType: 'add',
    radius: 16,
  },
  {
    id: 9,
    titleHe: 'הגדרות נוספות',
    textHe:
      'בהגדרות תוכל לשנות את ערכת הנושא של האפליקציה, להעביר לדארק מוד כמו שאתה אוהב ולתרגם את האפליקציה לאנגלית כדי ללמד בקלות שחקנים שאינם דוברים עברית!',
    titleEn: 'More Settings',
    textEn:
      'Customize color themes, switch between Dark & Light mode just the way you like, and toggle English anytime to easily teach non-Hebrew speakers!',
    targetType: 'settings',
    radius: 16,
  },
  {
    id: 10,
    titleHe: 'בהצלחה!',
    textHe:
      'מקווה שתאהב את האפליקציה ושהיא תהיה לך נוחה, אני אוהבת אותך 3>',
    titleEn: 'Have Fun!',
    textEn:
      'I hope you love the app and find it super handy. I love you 3>',
    targetType: 'none',
    radius: 28,
  },
];

interface RectState {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
  visible: boolean;
}

export function SpotlightTour({
  lang,
  firstGameId,
  onSetDemoPlayerCount,
  onPulseDemoFavorite,
  onComplete,
}: SpotlightTourProps) {
  const t = UI_STRINGS[lang];
  const [stepIndex, setStepIndex] = useState(0);
  const [closing, setClosing] = useState(false);

  const layerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [spotlight, setSpotlight] = useState<RectState>(() => ({
    top: window.innerHeight / 2,
    left: window.innerWidth / 2,
    width: 0,
    height: 0,
    radius: 28,
    visible: false,
  }));

  const [tooltipTop, setTooltipTop] = useState<number>(window.innerHeight * 0.36);
  const [placement, setPlacement] = useState<'below' | 'above' | 'center'>('center');
  const [arrowX, setArrowX] = useState<number | null>(null);
  const [arrowEdgeY, setArrowEdgeY] = useState<number | null>(null);

  const slide = SLIDES[stepIndex];
  const prevTitleRef = useRef<string>('');

  // Block manual wheel / touch scrolling while the tour is open
  // (programmatic window.scrollTo still moves the page automatically between steps)
  useEffect(() => {
    const preventManualScroll = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('wheel', preventManualScroll, { passive: false });
    window.addEventListener('touchmove', preventManualScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventManualScroll);
      window.removeEventListener('touchmove', preventManualScroll);
    };
  }, []);

  const getTargetElement = useCallback(
    (type: TourSlide['targetType']): HTMLElement | null => {
      switch (type) {
        case 'slider':
          return document.getElementById('player-slider-box');
        case 'filters':
          return document.getElementById('quick-filter-bar');
        case 'surprise':
          return document.getElementById('btn-surprise-me');
        case 'card':
          return firstGameId
            ? document.getElementById(`game-card-${firstGameId}`)
            : null;
        case 'heart':
          return firstGameId
            ? document.getElementById(`btn-fav-${firstGameId}`)
            : null;
        case 'plus':
          return firstGameId
            ? document.getElementById(`btn-log-match-${firstGameId}`)
            : null;
        case 'stats':
          return document.getElementById('btn-open-stats');
        case 'add':
          return document.getElementById('btn-open-add-game');
        case 'settings':
          return document.getElementById('btn-open-settings');
        default:
          return null;
      }
    },
    [firstGameId]
  );

  const measureCurrentStep = useCallback(() => {
    const layer = layerRef.current;
    const layerRect = layer
      ? layer.getBoundingClientRect()
      : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

    const vh = layerRect.height || window.innerHeight;
    const vw = layerRect.width || window.innerWidth;
    const tooltipHeight =
      tooltipRef.current?.getBoundingClientRect().height || 160;
    const bottomSafeLimit = Math.max(16, vh - tooltipHeight - 72);

    if (slide.targetType === 'none') {
      setSpotlight({
        top: vh / 2,
        left: vw / 2,
        width: 0,
        height: 0,
        radius: 28,
        visible: false,
      });
      setPlacement('center');
      setTooltipTop(
        Math.max(16, Math.min(bottomSafeLimit, (vh - tooltipHeight) / 2))
      );
      setArrowX(null);
      setArrowEdgeY(null);
      return;
    }

    const el = getTargetElement(slide.targetType);
    if (!el) return;

    const r = el.getBoundingClientRect();
    const relTop = r.top - layerRect.top;
    const relLeft = r.left - layerRect.left;

    const boxTop = relTop - SPOTLIGHT_PAD;
    const boxLeft = relLeft - SPOTLIGHT_PAD;
    const boxWidth = r.width + SPOTLIGHT_PAD * 2;
    const boxHeight = r.height + SPOTLIGHT_PAD * 2;
    const boxBottom = boxTop + boxHeight;

    setSpotlight({
      top: boxTop,
      left: boxLeft,
      width: boxWidth,
      height: boxHeight,
      radius: slide.radius,
      visible: true,
    });

    const exactCenterX = relLeft + r.width / 2;
    setArrowX(exactCenterX);

    // Guarantee ZERO overlap with the spotlighted element:
    // Check available space strictly below vs. strictly above
    const gap = 22;
    const spaceBelow = vh - boxBottom - 72; // room above Back button
    const spaceAbove = boxTop - 16;

    // Preferred anchor below controls-panel (Slides 2, 3, 4) or below card (Slides 5, 6, 7)
    let preferredBelowTop = boxBottom + gap;
    if (
      slide.targetType === 'slider' ||
      slide.targetType === 'filters' ||
      slide.targetType === 'surprise'
    ) {
      const panel = document.getElementById('controls-panel');
      const panelBottom = panel
        ? panel.getBoundingClientRect().bottom - layerRect.top
        : boxBottom;
      const belowPanel = Math.max(boxBottom + gap, panelBottom + 18);
      if (belowPanel + tooltipHeight <= vh - 72) {
        preferredBelowTop = belowPanel;
      }
    } else if (
      slide.targetType === 'card' ||
      slide.targetType === 'heart' ||
      slide.targetType === 'plus'
    ) {
      const cardEl = firstGameId
        ? document.getElementById(`game-card-${firstGameId}`)
        : null;
      const cardBottom = cardEl
        ? cardEl.getBoundingClientRect().bottom - layerRect.top
        : boxBottom;
      const belowCard = Math.max(boxBottom + gap, cardBottom + 18);
      if (belowCard + tooltipHeight <= vh - 72) {
        preferredBelowTop = belowCard;
      }
    } else {
      preferredBelowTop = Math.max(boxBottom + 32, Math.min(160, vh * 0.2));
    }

    if (spaceBelow >= tooltipHeight + gap) {
      setPlacement('below');
      setTooltipTop(
        Math.min(bottomSafeLimit, Math.max(boxBottom + gap, preferredBelowTop))
      );
      setArrowEdgeY(boxBottom);
    } else if (spaceAbove >= tooltipHeight + gap) {
      setPlacement('above');
      setTooltipTop(Math.max(16, boxTop - tooltipHeight - gap));
      setArrowEdgeY(boxTop);
    } else {
      // Fallback: pick whichever side has strictly more space so element stays visible
      if (spaceBelow >= spaceAbove) {
        setPlacement('below');
        setTooltipTop(Math.min(vh - tooltipHeight - 12, boxBottom + 14));
        setArrowEdgeY(boxBottom);
      } else {
        setPlacement('above');
        setTooltipTop(Math.max(12, boxTop - tooltipHeight - 14));
        setArrowEdgeY(boxTop);
      }
    }
  }, [slide, getTargetElement, firstGameId]);

  // Automatically scroll the page to the ideal framing position for each step
  useEffect(() => {
    if (slide.targetType === 'slider' || slide.targetType === 'filters') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (slide.targetType === 'surprise') {
      const el = document.getElementById('btn-surprise-me');
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // If viewport is short and Surprise button is too low for tooltip below, scroll slightly
        if (vh - rect.bottom < 250) {
          const targetScroll = Math.max(0, window.scrollY + rect.top - 96);
          window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } else if (slide.targetType === 'card') {
      const cardEl = firstGameId
        ? document.getElementById(`game-card-${firstGameId}`)
        : null;
      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        const desiredTop = 76;
        const targetScroll = Math.max(
          0,
          window.scrollY + rect.top - desiredTop
        );
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    } else if (
      slide.targetType === 'stats' ||
      slide.targetType === 'add' ||
      slide.targetType === 'settings'
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [slide.targetType, firstGameId]);

  useLayoutEffect(() => {
    measureCurrentStep();

    let rafId = 0;
    const startTime = performance.now();
    const trackLoop = (now: number) => {
      measureCurrentStep();
      if (now - startTime < 750) {
        rafId = requestAnimationFrame(trackLoop);
      }
    };
    rafId = requestAnimationFrame(trackLoop);

    const onScrollOrResize = () => measureCurrentStep();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    const targetEl = getTargetElement(slide.targetType);
    let ro: ResizeObserver | null = null;
    if (targetEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureCurrentStep());
      ro.observe(targetEl);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      ro?.disconnect();
    };
  }, [measureCurrentStep, getTargetElement, slide.targetType]);

  // Slide 2: Auto-animate player count slider knob
  useEffect(() => {
    if (slide.targetType !== 'slider') {
      onSetDemoPlayerCount(0);
      return;
    }

    const sequence = [2, 4, 6, 4, 2, 0];
    let idx = 0;
    let intervalId: number | undefined;

    const startDelay = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        onSetDemoPlayerCount(sequence[idx]);
        idx += 1;
        if (idx >= sequence.length) {
          window.clearInterval(intervalId);
        }
      }, 420);
    }, 520);

    return () => {
      window.clearTimeout(startDelay);
      if (intervalId) window.clearInterval(intervalId);
      onSetDemoPlayerCount(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.targetType]);

  // Slide 5: Auto-animate Heart toggling on/off
  useEffect(() => {
    if (slide.targetType !== 'heart' || !firstGameId) {
      if (firstGameId) onPulseDemoFavorite(firstGameId, null);
      return;
    }

    const states: (boolean | null)[] = [true, false, true, false, null];
    let idx = 0;
    let intervalId: number | undefined;

    const startDelay = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        onPulseDemoFavorite(firstGameId, states[idx]);
        idx += 1;
        if (idx >= states.length) {
          window.clearInterval(intervalId);
        }
      }, 520);
    }, 480);

    return () => {
      window.clearTimeout(startDelay);
      if (intervalId) window.clearInterval(intervalId);
      onPulseDemoFavorite(firstGameId, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide.targetType, firstGameId]);

  const finishTour = () => {
    if (closing) return;
    setClosing(true);
    onSetDemoPlayerCount(0);
    if (firstGameId) onPulseDemoFavorite(firstGameId, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      onComplete();
    }, 360);
  };

  const handleAdvance = () => {
    if (closing) return;
    if (stepIndex < SLIDES.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      finishTour();
    }
  };

  const handleBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    }
  };

  const title = lang === 'he' ? slide.titleHe : slide.titleEn;
  const text = lang === 'he' ? slide.textHe : slide.textEn;
  const titleChanged = prevTitleRef.current !== title;
  prevTitleRef.current = title;

  const tooltipHeight =
    tooltipRef.current?.getBoundingClientRect().height || 160;
  const showArrowBelow =
    spotlight.visible &&
    placement === 'below' &&
    arrowX !== null &&
    arrowEdgeY !== null &&
    tooltipTop > arrowEdgeY + 12;

  const showArrowAbove =
    spotlight.visible &&
    placement === 'above' &&
    arrowX !== null &&
    arrowEdgeY !== null &&
    arrowEdgeY > tooltipTop + tooltipHeight + 12;

  return createPortal(
    <div
      ref={layerRef}
      id="spotlight-tour-overlay"
      className={`tour-layer ${closing ? 'closing' : ''}`}
      dir="ltr"
      onClick={handleAdvance}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        id="tour-spotlight-cutout"
        className={`tour-spotlight ${spotlight.visible ? 'active' : 'collapsed'}`}
        style={{
          position: 'absolute',
          top: `${spotlight.top}px`,
          left: `${spotlight.left}px`,
          width: `${spotlight.width}px`,
          height: `${spotlight.height}px`,
          borderRadius: `${spotlight.radius}px`,
        }}
      />

      {showArrowBelow && arrowX !== null && arrowEdgeY !== null && (
        <svg
          className="tour-arrow-svg"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 202,
          }}
        >
          <line
            x1={arrowX}
            y1={tooltipTop - 4}
            x2={arrowX}
            y2={arrowEdgeY + 8}
            stroke="var(--gold-fill)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="4 4"
            opacity="0.92"
          />
          <polyline
            points={`${arrowX - 6},${arrowEdgeY + 15} ${arrowX},${
              arrowEdgeY + 7
            } ${arrowX + 6},${arrowEdgeY + 15}`}
            fill="none"
            stroke="var(--gold-fill)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {showArrowAbove && arrowX !== null && arrowEdgeY !== null && (
        <svg
          className="tour-arrow-svg"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 202,
          }}
        >
          <line
            x1={arrowX}
            y1={tooltipTop + tooltipHeight + 4}
            x2={arrowX}
            y2={arrowEdgeY - 8}
            stroke="var(--gold-fill)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="4 4"
            opacity="0.92"
          />
          <polyline
            points={`${arrowX - 6},${arrowEdgeY - 15} ${arrowX},${
              arrowEdgeY - 7
            } ${arrowX + 6},${arrowEdgeY - 15}`}
            fill="none"
            stroke="var(--gold-fill)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      <div
        ref={tooltipRef}
        id="tour-tooltip-card"
        className={`tour-tooltip ${slide.targetType === 'none' ? 'centered' : ''}`}
        dir={lang === 'he' ? 'rtl' : 'ltr'}
        style={{ position: 'absolute', top: `${tooltipTop}px` }}
      >
        <h2
          key={titleChanged ? `title-${title}` : `title-keep-${title}`}
          className="tour-title"
        >
          {title}
        </h2>
        <p key={`body-${stepIndex}`} className="tour-body">
          {text}
        </p>
        <div className="tour-hint">
          {stepIndex === SLIDES.length - 1
            ? t.tourTapToFinish
            : t.tourTapToContinue}{' '}
          · {stepIndex + 1}/{SLIDES.length}
        </div>
      </div>

      {stepIndex > 0 && (
        <button
          id="tour-back-btn"
          type="button"
          className="tour-back-btn"
          onClick={handleBack}
        >
          <ChevronLeft size={16} strokeWidth={2.4} />
          <span>{t.tourBack}</span>
        </button>
      )}
    </div>,
    document.body
  );
}
