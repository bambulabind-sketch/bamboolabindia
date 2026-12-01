import Image from 'next/image';
import type {
  NavigationItem,
  NavigationLink,
} from '@/features/homepage/types/homepage.types';
import { Icon } from '../ui/icon';
import styles from './site-header.module.css';

function NavigationCard({
  link,
  onNavigate,
  editorial = false,
}: {
  link: NavigationLink;
  onNavigate: () => void;
  editorial?: boolean;
}) {
  return (
    <a
      className={editorial ? styles.editorialCard : styles.card}
      href={link.href}
      onClick={onNavigate}
    >
      {link.image && (
        <span className={styles.image}>
          <Image
            src={link.image}
            alt=""
            width={320}
            height={200}
            sizes={editorial ? '(max-width: 1179px) 50vw, 282px' : '160px'}
          />
        </span>
      )}
      <span className={styles.cardCopy}>
        <strong>{link.label}</strong>
        {link.description && (
          <span className={styles.description}>{link.description}</span>
        )}
        {link.cta && (
          <span className={styles.cta}>
            {link.cta}
            <Icon name="right" size={13} />
          </span>
        )}
      </span>
    </a>
  );
}

export function NavigationPanel({
  item,
  onNavigate,
}: {
  item: NavigationItem;
  onNavigate: () => void;
}) {
  const links = item.children ?? [];
  if (item.layout === 'editorial') {
    const groups = [...new Set(links.map((link) => link.group ?? item.label))];
    return (
      <div className={styles.panelInner}>
        {groups.map((group) => (
          <section
            className={styles.editorialGroup}
            key={group}
            aria-label={group}
          >
            <h2 className={styles.sectionTitle}>{group}</h2>
            <div className={styles.editorialGrid}>
              {links
                .filter((link) => (link.group ?? item.label) === group)
                .map((link) => (
                  <NavigationCard
                    key={link.label}
                    link={link}
                    onNavigate={onNavigate}
                    editorial
                  />
                ))}
            </div>
          </section>
        ))}
      </div>
    );
  }
  return (
    <div
      className={[
        styles.panelInner,
        links.length === 2 ? styles.compactPanel : '',
      ].join(' ')}
    >
      {item.sectionTitle && (
        <div className={styles.panelHeading}>
          <h2 className={styles.sectionTitle}>{item.sectionTitle}</h2>
          <div className={styles.panelActions}>
            {item.actions?.map((action) => (
              <a href={action.href} key={action.label} onClick={onNavigate}>
                {action.label}
                <Icon name="right" size={13} />
              </a>
            ))}
          </div>
        </div>
      )}
      <div
        className={[
          styles.cardGrid,
          item.layout === 'products' ? styles.productsGrid : '',
          item.layout === 'links' ? styles.textGrid : '',
        ].join(' ')}
      >
        {links.map((link) => (
          <NavigationCard
            key={link.label}
            link={link}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </div>
  );
}
