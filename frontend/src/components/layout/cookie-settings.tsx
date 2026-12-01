'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/ui/icon';
import {
  areVideoEmbedsAllowed,
  saveCookiePreferences,
} from '@/lib/privacy/cookie-preferences';
import styles from './site-footer.module.css';

function PreferencesDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [externalMedia, setExternalMedia] = useState(areVideoEmbedsAllowed);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={styles.cookieDialog}
      aria-labelledby="cookie-settings-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.cookieHeading}>
        <h2 id="cookie-settings-title">Cookie settings</h2>
        <button
          type="button"
          aria-label="Close cookie settings"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <p>
        Essential site preferences are always enabled. YouTube videos only load
        when you choose to play them.
      </p>
      <label className={styles.cookieOption}>
        <input
          type="checkbox"
          checked={externalMedia}
          onChange={(event) => setExternalMedia(event.target.checked)}
        />
        <span>Allow YouTube video embeds</span>
      </label>
      <p>
        You can turn embeds off and watch videos directly on YouTube instead.
      </p>
      <button
        type="button"
        className={styles.cookieSave}
        onClick={() => {
          saveCookiePreferences(externalMedia);
          onClose();
        }}
      >
        Save preferences
      </button>
    </dialog>,
    document.body,
  );
}

export function CookieSettings() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={styles.policyButton}
        type="button"
        onClick={() => setOpen(true)}
      >
        Cookie Settings
      </button>
      {open && <PreferencesDialog onClose={() => setOpen(false)} />}
    </>
  );
}
