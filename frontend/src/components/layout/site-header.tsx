'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { NavigationItem } from '@/features/homepage/types/homepage.types';
import { Icon } from '../ui/icon';
import { NavigationPanel } from './navigation-panel';
import styles from './site-header.module.css';

export function SiteHeader({ items }: { items: NavigationItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selected = items.find((item) => item.id === active);
  const cancelHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const close = () => {
    cancelHover();
    setActive(null);
    setMobileOpen(false);
  };
  const toggle = (id: string) => {
    cancelHover();
    setActive((current) => (current === id ? null : id));
  };
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (mobileOpen) mobileButton.current?.focus();
      else if (active) triggers.current[active]?.focus();
      close();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [active, mobileOpen]);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1180px)');
    const reset = () => close();
    query.addEventListener('change', reset);
    return () => {
      query.removeEventListener('change', reset);
      cancelHover();
    };
  }, []);
  return (
    <header
      className={styles.header}
      ref={header}
      onMouseLeave={() => {
        cancelHover();
        if (!mobileOpen) setActive(null);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          cancelHover();
          setActive(null);
        }
      }}
    >
      <div className={styles.bar}>
        <Link
          className={styles.brand}
          href="/"
          aria-label="Bambu Lab home"
          onClick={close}
        >
          <Image
            src="/images/navigation/brand.svg"
            alt="Bambu Lab"
            width={110}
            height={40}
            priority
            unoptimized
          />
        </Link>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {items.map((item) => (
            <div
              className={styles.navItem}
              key={item.id}
              onMouseEnter={() => {
                cancelHover();
                hoverTimer.current = setTimeout(
                  () => setActive(item.children?.length ? item.id : null),
                  120,
                );
              }}
              onMouseLeave={cancelHover}
            >
              {item.children?.length ? (
                <button
                  type="button"
                  className={
                    styles.trigger +
                    (active === item.id ? ' ' + styles.open : '')
                  }
                  ref={(node) => {
                    triggers.current[item.id] = node;
                  }}
                  aria-expanded={active === item.id}
                  aria-controls={'navigation-' + item.id}
                  onClick={() => toggle(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      cancelHover();
                      setActive(item.id);
                      requestAnimationFrame(() =>
                        document
                          .querySelector<HTMLElement>(
                            '#navigation-' + item.id + ' a',
                          )
                          ?.focus(),
                      );
                    }
                  }}
                >
                  {item.id === 'products' && <span aria-hidden="true">🔥</span>}
                  {item.label}
                  <Icon name="chevron" size={11} />
                </button>
              ) : (
                <a className={styles.trigger} href={item.href} onClick={close}>
                  {item.label}
                </a>
              )}
            </div>
          ))}
        </nav>
        <div className={styles.actions}>
          <a
            className={styles.account}
            href="/account"
            aria-label="Your Bambu Lab account"
          >
            <Icon name="user" size={27} />
          </a>
          <a className={styles.buy} href="/products">
            To Buy
          </a>
          <button
            className={styles.mobileToggle}
            type="button"
            ref={mobileButton}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => {
              cancelHover();
              setMobileOpen(!mobileOpen);
              setActive(null);
            }}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={25} />
          </button>
        </div>
      </div>
      {active && !mobileOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Close dropdown navigation"
          tabIndex={-1}
          onClick={close}
        />
      )}
      {items
        .filter((item) => item.children?.length)
        .map((item) => (
          <div
            className={styles.panel}
            id={'navigation-' + item.id}
            key={item.id}
            hidden={active !== item.id || mobileOpen}
            aria-label={item.label + ' navigation'}
          >
            <NavigationPanel item={item} onNavigate={close} />
          </div>
        ))}
      <nav
        id="mobile-navigation"
        className={styles.mobileNav}
        aria-label="Mobile navigation"
        hidden={!mobileOpen}
      >
        {items.map((item) => (
          <div key={item.id} className={styles.mobileItem}>
            {item.children?.length ? (
              <>
                <button
                  type="button"
                  aria-expanded={active === item.id}
                  aria-controls={'mobile-' + item.id}
                  onClick={() => toggle(item.id)}
                >
                  <span>
                    {item.id === 'products' && (
                      <span aria-hidden="true">🔥 </span>
                    )}
                    {item.label}
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
                <div
                  id={'mobile-' + item.id}
                  className={styles.mobileSubmenu}
                  hidden={active !== item.id}
                >
                  {item.actions?.map((link) => (
                    <a
                      className={styles.mobileAction}
                      href={link.href}
                      key={link.label}
                      onClick={close}
                    >
                      {link.label}
                      <Icon name="right" size={12} />
                    </a>
                  ))}
                  {item.children.map((link, index) => (
                    <div key={link.label}>
                      {link.group &&
                        link.group !== item.children?.[index - 1]?.group && (
                          <p className={styles.mobileGroup}>{link.group}</p>
                        )}
                      <a href={link.href} onClick={close}>
                        {link.image && (
                          <Image
                            src={link.image}
                            alt=""
                            width={70}
                            height={52}
                            sizes="70px"
                          />
                        )}
                        <span>
                          {link.label}
                          {link.cta && <small>{link.cta} ›</small>}
                        </span>
                      </a>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <a href={item.href} onClick={close}>
                {item.label}
              </a>
            )}
          </div>
        ))}
        <a
          className={styles.mobileAccount}
          href="/account"
          onClick={close}
        >
          <Icon name="user" />
          Your account
        </a>
      </nav>
      <span className="sr-only" aria-live="polite">
        {selected ? selected.label + ' navigation expanded' : ''}
      </span>
    </header>
  );
}
