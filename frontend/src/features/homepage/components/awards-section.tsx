import Image from 'next/image';
import { awardReviews } from '../config/award-reviews';
import styles from './awards-section.module.css';

export function AwardsSection() {
  return (
    <section className={styles.section} aria-labelledby="awards-title">
      <div className={styles.inner}>
        <h2 id="awards-title" className={styles.heading}>
          Awards &amp; Reviews
        </h2>
        <div className={styles.grid}>
          <div className={styles.awards}>
            <a
              className={styles.cover}
              href="https://time.com/collections/best-inventions-2025/7318424/bambu-lab-h2d/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Bambu Lab H2D: TIME Best Inventions of 2025"
            >
              <Image
                src="/images/awards/time-2025.jpg"
                alt="TIME Best Inventions of 2025 cover, Robots Come Home"
                width={1200}
                height={1600}
                sizes="(max-width: 639px) 80vw, (max-width: 1023px) 40vw, 310px"
                quality={90}
              />
            </a>
            <div className={styles.badges}>
              <a
                href="https://all3dp.com/1/best-3d-printer-diy-3d-printer-kit-3d-printer-comparison/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="All3DP best 3D printers"
              >
                <Image
                  src="/images/awards/all3dp-beginners.svg"
                  alt="All3DP Best 3D Printer for Beginners 2025"
                  width={56}
                  height={66}
                />
              </a>
              <a
                href="https://www.tomshardware.com/3d-printing/bambu-lab-h2d-review"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Tom’s Hardware Bambu Lab H2D review"
              >
                <Image
                  src="/images/awards/toms-editors-choice.png"
                  alt="Tom’s Hardware Editor’s Choice"
                  width={64}
                  height={64}
                />
              </a>
              <a
                href="https://all3dp.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="All3DP"
              >
                <Image
                  src="/images/awards/all3dp.svg"
                  alt="All3DP"
                  width={64}
                  height={64}
                />
              </a>
            </div>
          </div>
          {awardReviews.map((review) => (
            <a
              key={review.id}
              className={styles.review}
              href={review.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={review.publication + ': ' + review.title}
            >
              <Image
                className={styles.logo}
                src={review.logo}
                alt={review.publication}
                width={review.logoWidth}
                height={32}
              />
              <h3>{review.title}</h3>
              <p>{review.excerpt}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
