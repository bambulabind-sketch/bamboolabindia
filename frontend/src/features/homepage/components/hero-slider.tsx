'use client';
import Image from 'next/image';
import { useRef } from 'react';
import type { HeroSlide } from '../types/homepage.types';
import { useHeroSlider } from '../hooks/use-hero-slider';
import { Icon } from '@/components/ui/icon';
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const {
    index,
    goTo,
    paused,
    setPaused,
    setHovered,
    setFocused,
    reducedMotion,
  } = useHeroSlider(slides.length);
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = slides[index];
  if (!current) return null;
  return (
    <section
      className={'hero-slider theme-' + current.theme}
      aria-label="Featured products"
      aria-roledescription="carousel"
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          goTo(index + 1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goTo(index - 1);
        }
      }}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        if (touch) start.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={(event) => {
        const touch = event.changedTouches[0];
        if (start.current && touch) {
          const dx = touch.clientX - start.current.x,
            dy = touch.clientY - start.current.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4)
            goTo(index + (dx < 0 ? 1 : -1));
        }
        start.current = null;
      }}
    >
      {slides.map((slide, slideIndex) => (
        <article
          key={slide.id}
          className={
            'hero-slide slide-' +
            slide.id +
            (index === slideIndex ? ' is-active' : '')
          }
          aria-roledescription="slide"
          aria-label={
            slideIndex + 1 + ' of ' + slides.length + ': ' + slide.title
          }
          aria-hidden={index !== slideIndex}
          inert={index !== slideIndex}
        >
          <div className="hero-image-wrap">
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              sizes="100vw"
              priority={slideIndex === 0}
              quality={90}
              style={{ objectPosition: slide.position }}
            />
          </div>
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="hero-eyebrow">{slide.eyebrow}</p>
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-subtitle">{slide.subtitle}</p>
            <div className="hero-ctas">
              <a className="hero-button primary" href={slide.buyHref}>
                Buy now
              </a>
              <a className="hero-button secondary" href={slide.learnHref}>
                Learn more
              </a>
            </div>
          </div>
        </article>
      ))}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="slide-arrow previous"
            aria-label="Previous slide"
            onClick={() => goTo(index - 1)}
          >
            <Icon name="left" size={28} />
          </button>
          <button
            type="button"
            className="slide-arrow next"
            aria-label="Next slide"
            onClick={() => goTo(index + 1)}
          >
            <Icon name="right" size={28} />
          </button>
          <div className="slider-controls">
            <div
              className="slider-dots"
              role="group"
              aria-label="Choose a slide"
            >
              {slides.map((slide, slideIndex) => (
                <button
                  key={slide.id}
                  type="button"
                  className={
                    'slide-dot' + (index === slideIndex ? ' is-active' : '')
                  }
                  aria-label={'Show ' + slide.title}
                  aria-current={index === slideIndex ? 'true' : undefined}
                  onClick={() => goTo(slideIndex)}
                >
                  <span />
                </button>
              ))}
            </div>
            {!reducedMotion && (
              <button
                className="slider-pause"
                type="button"
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused(!paused)}
              >
                <Icon name={paused ? 'play' : 'pause'} size={15} />
              </button>
            )}
          </div>
        </>
      )}
      <p
        className="sr-only"
        role="status"
        aria-live={paused || reducedMotion ? 'polite' : 'off'}
      >
        {current.title + ', slide ' + (index + 1) + ' of ' + slides.length}
      </p>
    </section>
  );
}
