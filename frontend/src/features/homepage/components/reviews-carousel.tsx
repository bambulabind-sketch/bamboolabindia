'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/icon';
import { reviewVideos, type ReviewVideo } from '../config/review-videos';
import { ReviewVideoDialog } from './review-video-dialog';
import styles from './reviews-carousel.module.css';

function ReviewCard({
  video,
  onPlay,
}: {
  video: ReviewVideo;
  onPlay: (video: ReviewVideo) => void;
}) {
  return (
    <article className={styles.card}>
      <button
        type="button"
        className={styles.thumbnail}
        aria-label={'Play ' + video.title}
        onClick={() => onPlay(video)}
      >
        <Image
          src={video.thumbnail}
          alt=""
          width={1280}
          height={720}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 282px"
          quality={90}
        />
        <span className={styles.playIcon} aria-hidden="true">
          <svg viewBox="0 0 68 48" width="44" height="32">
            <rect width="68" height="48" rx="12" fill="#ff0000" />
            <path d="m27 13 21 11-21 11Z" fill="#fff" />
          </svg>
        </span>
      </button>
      <div className={styles.caption}>
        <a
          className={styles.channelLink}
          href={video.channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Visit ' + video.channel + ' on YouTube'}
        >
          <Image
            src={video.avatar}
            alt=""
            width={48}
            height={48}
            sizes="48px"
          />
        </a>
        <button
          type="button"
          className={styles.videoTitle}
          onClick={() => onPlay(video)}
          title={video.title}
        >
          {video.title}
        </button>
      </div>
    </article>
  );
}

export function ReviewsCarousel({
  videos = reviewVideos,
}: {
  videos?: readonly ReviewVideo[];
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(4);
  const [activeVideo, setActiveVideo] = useState<ReviewVideo | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const swipedAt = useRef<number | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const tablet = window.matchMedia('(min-width: 640px)');
    const update = () => {
      setPageSize(desktop.matches ? 4 : tablet.matches ? 2 : 1);
      setPageIndex(0);
    };
    update();
    desktop.addEventListener('change', update);
    tablet.addEventListener('change', update);
    return () => {
      desktop.removeEventListener('change', update);
      tablet.removeEventListener('change', update);
    };
  }, []);

  if (videos.length === 0) return null;

  const pageCount = Math.ceil(videos.length / pageSize);
  const page = Math.min(pageIndex, pageCount - 1);
  const visibleVideos = videos.slice(page * pageSize, (page + 1) * pageSize);
  const goToPage = (nextPage: number) => {
    if (nextPage >= 0 && nextPage < pageCount) setPageIndex(nextPage);
  };

  return (
    <section className={styles.section} aria-labelledby="reviews-title">
      <div className={styles.inner}>
        <h2 id="reviews-title" className={styles.heading}>
          Check Out What the Pros Are Saying
        </h2>
        <div
          className={styles.carousel}
          ref={carouselRef}
          role="region"
          aria-label="Professional video reviews"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              event.currentTarget.focus();
              goToPage(page - 1);
            }
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              event.currentTarget.focus();
              goToPage(page + 1);
            }
          }}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            swipedAt.current = null;
            if (touch)
              touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(event) => {
            const touch = event.changedTouches[0];
            if (touch && touchStart.current) {
              const dx = touch.clientX - touchStart.current.x;
              const dy = touch.clientY - touchStart.current.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                swipedAt.current = performance.now();
                goToPage(page + (dx < 0 ? 1 : -1));
              }
            }
            touchStart.current = null;
          }}
          onClickCapture={(event) => {
            if (
              swipedAt.current !== null &&
              performance.now() - swipedAt.current < 500 &&
              event.detail > 0
            ) {
              event.preventDefault();
              event.stopPropagation();
            }
            swipedAt.current = null;
          }}
        >
          <button
            type="button"
            className={styles.previous}
            aria-label="Previous review videos"
            disabled={page === 0}
            onClick={() => goToPage(page - 1)}
          >
            <Icon name="left" size={36} />
          </button>
          <div
            id="review-video-page"
            className={styles.grid}
            key={page + ':' + pageSize}
          >
            {visibleVideos.map((video) => (
              <ReviewCard
                key={video.id}
                video={video}
                onPlay={setActiveVideo}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.next}
            aria-label="Next review videos"
            disabled={page === pageCount - 1}
            onClick={() => goToPage(page + 1)}
          >
            <Icon name="right" size={36} />
          </button>
        </div>
        {pageCount > 1 && (
          <div
            className={styles.pagination}
            role="group"
            aria-label="Video review pages"
          >
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={'Show video page ' + (index + 1)}
                aria-current={page === index ? 'true' : undefined}
                aria-controls="review-video-page"
                onClick={() => goToPage(index)}
              >
                <span />
              </button>
            ))}
          </div>
        )}
        <p className="sr-only" role="status" aria-live="polite">
          {'Showing videos ' +
            (page * pageSize + 1) +
            ' to ' +
            Math.min((page + 1) * pageSize, videos.length) +
            ' of ' +
            videos.length}
        </p>
      </div>
      {activeVideo && (
        <ReviewVideoDialog
          video={activeVideo}
          fallbackFocusRef={carouselRef}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </section>
  );
}
