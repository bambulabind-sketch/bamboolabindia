import Image from 'next/image';
import {
  printingInspirations,
  type PrintingInspiration,
} from '../config/printing-inspirations';
import styles from './printing-inspiration-section.module.css';

function InspirationCard({
  inspiration,
}: {
  inspiration: PrintingInspiration;
}) {
  const titleId = 'printing-inspiration-' + inspiration.id;
  const descriptionId = titleId + '-description';

  return (
    <a
      className={styles.card}
      href={inspiration.href}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-inspiration={inspiration.id}
    >
      <Image
        className={styles.image}
        src={inspiration.image.src}
        width={inspiration.image.width}
        height={inspiration.image.height}
        alt={inspiration.image.alt}
        sizes="(max-width: 767px) calc(100vw - 32px), (min-width: 1900px) 832px, 44vw"
        quality={90}
      />
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.caption}>
        <div className={styles.text}>
          <h3 id={titleId} className={styles.cardTitle}>
            {inspiration.title}
          </h3>
          <p id={descriptionId} className={styles.description}>
            {inspiration.description}
          </p>
        </div>
        <span className={styles.arrow} aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </span>
      </div>
    </a>
  );
}

export function PrintingInspirationSection() {
  return (
    <section
      className={styles.section}
      aria-labelledby="printing-inspiration-title"
    >
      <div className={styles.inner}>
        <h2 id="printing-inspiration-title" className={styles.heading}>
          What You Can Do with 3D Printing
        </h2>
        <div className={styles.grid}>
          {printingInspirations.map((inspiration) => (
            <InspirationCard key={inspiration.id} inspiration={inspiration} />
          ))}
        </div>
      </div>
    </section>
  );
}
