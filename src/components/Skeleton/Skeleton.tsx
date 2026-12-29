import styles from './Skeleton.module.css';

export function ProductCardSkeleton() {
  return (
    <div className={styles.cardSkeleton} aria-hidden="true">
      <div className={styles.headerSkeleton}>
        <div className={`${styles.skeleton} ${styles.brandSkeleton}`}></div>
        <div className={`${styles.skeleton} ${styles.titleSkeleton}`}></div>
      </div>
      
      <div className={styles.contentSkeleton}>
        <div className={`${styles.skeleton} ${styles.imageSkeleton}`}></div>
        <div className={styles.detailsSkeleton}>
          <div className={`${styles.skeleton} ${styles.line1}`}></div>
          <div className={`${styles.skeleton} ${styles.line2}`}></div>
          <div className={`${styles.skeleton} ${styles.line3}`}></div>
        </div>
      </div>
    </div>
  );
}
