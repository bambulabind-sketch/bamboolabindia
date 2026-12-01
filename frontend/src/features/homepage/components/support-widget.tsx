'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/icon';
export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    }
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);
  return (
    <div className="support-widget" ref={root}>
      {open && (
        <section
          id="support-panel"
          className="support-panel"
          aria-label="Bambu Lab support"
        >
          <div className="support-panel-heading">
            <strong>How can we help?</strong>
            <button
              type="button"
              aria-label="Close support"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <p>Find answers and get help with your Bambu Lab products.</p>
          <a href="/academy">
            Browse the knowledge base
          </a>
          <a href="/support">Contact customer support</a>
          <a href="/community">Ask the community</a>
        </section>
      )}
      <button
        className="support-trigger"
        ref={trigger}
        type="button"
        aria-label={open ? 'Close help' : 'Open help'}
        aria-expanded={open}
        aria-controls="support-panel"
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? 'close' : 'support'} size={30} />
      </button>
    </div>
  );
}
