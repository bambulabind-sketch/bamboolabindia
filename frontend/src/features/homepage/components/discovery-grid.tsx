import Image from 'next/image';
import { Icon } from '@/components/ui/icon';
import {
  discoveryCards,
  type DiscoveryCardData,
} from '../config/discovery-cards';
import styles from './discovery-grid.module.css';

function DiscoveryCard({ card }: { card: DiscoveryCardData }) {
  const titleId = 'discovery-' + card.id;

  return (
    <article
      className={styles.card}
      data-card={card.id}
      aria-labelledby={titleId}
    >
      <Image
        className={styles.image}
        src={card.image.src}
        width={card.image.width}
        height={card.image.height}
        alt={card.image.alt}
        sizes="(max-width: 639px) 100vw, (max-width: 1199px) 50vw, 80vw"
        quality={90}
      />
      <div className={styles.copy}>
        <p className={styles.category}>{card.category}</p>
        <h2 id={titleId} className={styles.title}>
          {card.title}
        </h2>
        <div className={styles.links}>
          {card.links.map((link) => (
            <a
              key={link.label}
              className={styles.link}
              href={link.href}
              aria-label={link.label + ': ' + card.category}
            >
              {link.label}
              <Icon name="right" size={12} />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

export function DiscoveryGrid() {
  return (
    <section className={styles.grid} aria-label="Explore Bambu Lab">
      {discoveryCards.map((card) => (
        <DiscoveryCard key={card.id} card={card} />
      ))}
    </section>
  );
}
