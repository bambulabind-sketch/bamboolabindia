'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/ui/icon';
import type { ReviewVideo } from '../config/review-videos';
import styles from './reviews-carousel.module.css';
import {
  saveCookiePreferences,
  useVideoEmbedPreference,
} from '@/lib/privacy/cookie-preferences';

export function ReviewVideoDialog({
  video,
  onClose,
  fallbackFocusRef,
}: {
  video: ReviewVideo;
  onClose: () => void;
  fallbackFocusRef: RefObject<HTMLDivElement | null>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const allowEmbeds = useVideoEmbedPreference();

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      else fallbackFocusRef.current?.focus();
    };
  }, [fallbackFocusRef]);

  return createPortal(
    <dialog
      className={styles.dialog}
      ref={dialogRef}
      aria-labelledby="review-player-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.dialogHeader}>
        <h3 id="review-player-title">{video.title}</h3>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Close video"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className={styles.player}>
        {allowEmbeds ? (
          <iframe
            key={video.id}
            src={
              'https://www.youtube-nocookie.com/embed/' +
              video.id +
              '?autoplay=1&rel=0&playsinline=1'
            }
            title={'YouTube video player: ' + video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className={styles.playerPreference}>
            <p>
              YouTube video embeds are turned off in your cookie preferences.
            </p>
            <button type="button" onClick={() => saveCookiePreferences(true)}>
              Allow YouTube videos
            </button>
          </div>
        )}
      </div>
      <div className={styles.dialogFooter}>
        <span>{video.channel}</span>
        <a
          href={'https://www.youtube.com/watch?v=' + video.id}
          target="_blank"
          rel="noopener noreferrer"
        >
          Watch on YouTube
        </a>
      </div>
    </dialog>,
    document.body,
  );
}
