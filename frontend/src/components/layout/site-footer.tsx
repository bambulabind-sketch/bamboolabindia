import Image from 'next/image';
import { footerColumns, footerPolicies, socialLinks } from '@/config/footer';
import { NewsletterSignup } from '@/features/newsletter/components/newsletter-signup';
import { CookieSettings } from './cookie-settings';
import styles from './site-footer.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.inner}>
        <div className={styles.newsletter}>
          <h2>
            Be the first to receive our latest product updates, newest
            offerings, free product trials and more.
          </h2>
          <NewsletterSignup />
        </div>
        <nav className={styles.columns} aria-label="Footer navigation">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={styles.legalRow}>
          <nav className={styles.policies} aria-label="Legal and privacy">
            {footerPolicies.map(([label, href]) => (
              <a key={label} href={href}>
                {label}
              </a>
            ))}
            <CookieSettings />
          </nav>
          <div className={styles.socials}>
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={'Bambu Lab on ' + social.name}
              >
                <Image
                  src={'/icons/social/' + social.icon + '.svg'}
                  alt=""
                  width={20}
                  height={20}
                />
              </a>
            ))}
          </div>
        </div>
        <div className={styles.bottomRow}>
          <p>
            Copyright © {new Date().getFullYear()} Bambu Lab All Rights
            Reserved.
          </p>
          <a
            className={styles.locale}
            href="/"
            aria-label="India ? English storefront"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4" ry="10" />
              <path d="M2 12h20" />
            </svg>
            <span>India</span>
            <span className={styles.language}>English</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
