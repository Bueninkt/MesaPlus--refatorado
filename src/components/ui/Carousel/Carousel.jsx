import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import styles from './Carousel.module.css';

const CarouselContext = createContext(null);

function useCarousel() {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error('Componentes Carousel* devem ser usados dentro de <Carousel>.');
  }
  return context;
}

export function Carousel({
  children,
  className = '',
  orientation = 'horizontal',
  'aria-label': ariaLabel = 'Carrossel de conteúdo',
  ...rest
}) {
  const trackRef = useRef(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const tolerance = 4;
    if (orientation === 'vertical') {
      setCanScrollPrev(track.scrollTop > tolerance);
      setCanScrollNext(track.scrollTop + track.clientHeight < track.scrollHeight - tolerance);
    } else {
      setCanScrollPrev(track.scrollLeft > tolerance);
      setCanScrollNext(track.scrollLeft + track.clientWidth < track.scrollWidth - tolerance);
    }
  }, [orientation]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const rafId = window.requestAnimationFrame(updateScrollState);
    track.addEventListener('scroll', updateScrollState, { passive: true });

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(track);
      Array.from(track.children).forEach((child) => observer.observe(child));
    } else {
      window.addEventListener('resize', updateScrollState);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      track.removeEventListener('scroll', updateScrollState);
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', updateScrollState);
      }
    };
  }, [updateScrollState, children]);

  const scrollByStep = useCallback(
    (direction) => {
      const track = trackRef.current;
      if (!track) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const firstItem = track.firstElementChild;
      const stepSize = firstItem
        ? firstItem.getBoundingClientRect().width
        : Math.max(240, track.clientWidth * 0.75);

      if (orientation === 'vertical') {
        track.scrollBy({
          top: direction * stepSize,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      } else {
        track.scrollBy({
          left: direction * stepSize,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [orientation]
  );

  const scrollPrev = useCallback(() => scrollByStep(-1), [scrollByStep]);
  const scrollNext = useCallback(() => scrollByStep(1), [scrollByStep]);

  const handleKeyDown = useCallback(
    (event) => {
      if (orientation === 'horizontal') {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          scrollPrev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          scrollNext();
        }
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        scrollNext();
      }
    },
    [orientation, scrollPrev, scrollNext]
  );

  return (
    <CarouselContext.Provider
      value={{
        trackRef,
        orientation,
        canScrollPrev,
        canScrollNext,
        scrollPrev,
        scrollNext,
      }}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className={`${styles.carousel} ${className}`.trim()}
        {...rest}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  );
}

export const CarouselContent = forwardRef(function CarouselContent(
  { children, className = '', ...rest },
  ref
) {
  const { trackRef, orientation } = useCarousel();

  const setRefs = useCallback(
    (node) => {
      trackRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref, trackRef]
  );

  return (
    <div className={styles.viewport}>
      <div
        ref={setRefs}
        className={[
          styles.content,
          orientation === 'vertical' ? styles.contentVertical : styles.contentHorizontal,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {children}
      </div>
    </div>
  );
});

export const CarouselItem = forwardRef(function CarouselItem(
  { children, className = '', ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="slide"
      className={`${styles.item} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
});

export function CarouselPrevious({ className = '', 'aria-label': ariaLabel = 'Slide anterior', ...rest }) {
  const { scrollPrev, canScrollPrev } = useCarousel();

  return (
    <button
      type="button"
      onClick={scrollPrev}
      disabled={!canScrollPrev}
      aria-label={ariaLabel}
      className={`${styles.navButton} ${styles.prevButton} ${className}`.trim()}
      {...rest}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      <span className="sr-only">{ariaLabel}</span>
    </button>
  );
}

export function CarouselNext({ className = '', 'aria-label': ariaLabel = 'Próximo slide', ...rest }) {
  const { scrollNext, canScrollNext } = useCarousel();

  return (
    <button
      type="button"
      onClick={scrollNext}
      disabled={!canScrollNext}
      aria-label={ariaLabel}
      className={`${styles.navButton} ${styles.nextButton} ${className}`.trim()}
      {...rest}
    >
      <ArrowRight size={16} aria-hidden="true" />
      <span className="sr-only">{ariaLabel}</span>
    </button>
  );
}
