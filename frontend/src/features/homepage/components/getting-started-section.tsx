import Image from 'next/image';
import { Icon } from '@/components/ui/icon';
import {
  gettingStartedResources,
  type GettingStartedResource,
} from '../config/getting-started-resources';
import styles from './getting-started-section.module.css';

function ResourceCard({ resource }: { resource: GettingStartedResource }) {
  const titleId = 'getting-started-' + resource.id;

  return (
    <article
      className={styles.card}
      aria-labelledby={titleId}
      data-resource={resource.id}
    >
      <Image
        className={styles.image}
        src={resource.image.src}
        width={1152}
        height={1440}
        alt={resource.image.alt}
        sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 899px) 50vw, (max-width: 1279px) 33vw, 384px"
        quality={90}
      />
      <div className={styles.copy}>
        <h3 id={titleId} className={styles.cardTitle}>
          {resource.title.map((line, index) => (
            <span key={line}>
              {line}
              {index < resource.title.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h3>
        <a
          className={styles.link}
          href={resource.link.href}
          aria-label={resource.link.label + ': ' + resource.title.join(' ')}
        >
          {resource.link.label}
          <Icon name="right" size={12} />
        </a>
      </div>
    </article>
  );
}

export function GettingStartedSection() {
  return (
    <section className={styles.section} aria-labelledby="getting-started-title">
      <div className={styles.inner}>
        <h2 id="getting-started-title" className={styles.heading}>
          New to 3D Printing? This Is the Place to Start
        </h2>
        <div className={styles.grid}>
          {gettingStartedResources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </div>
      </div>
    </section>
  );
}
