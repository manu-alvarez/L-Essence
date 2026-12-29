import Link from 'next/link';
import styles from './ProductCard.module.css';

interface Product {
  id?: string;
  ean: string;
  name: string;
  brand: string | null;
  category: string | null;
  description: string | null;
  imageUrl: string | null;
  source: string;
  isCached?: boolean;
}

export default function ProductCard({ product }: { product: Product }) {
  // Solo aplicar transition names en el hover o si se pudiera,
  // idealmente se usa la API de next-view-transitions, pero como Next 15 tiene
  // soporte experimental de view transitions, lo más simple es link estándar.
  
  return (
    <Link href={`/product/${product.ean || product.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
      <article className={styles.card}>
        <header className={styles.header}>
          <div>
            {product.brand && <div className={styles.brand}>{product.brand}</div>}
            <h3 className={styles.name}>{product.name}</h3>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            {product.category && <span className={styles.badge}>{product.category}</span>}
            {product.isCached && <span className={`${styles.badge} ${styles.cachedBadge}`}>Local DB</span>}
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.imageWrapper}>
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className={styles.image} loading="lazy" />
            ) : (
              <span className={styles.noImage}>Sin imagen</span>
            )}
          </div>

          <div className={styles.details}>
            {product.description && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Descripción</span>
                <span className={styles.description} title={product.description}>
                  {product.description}
                </span>
              </div>
            )}
          </div>
        </div>

        <footer className={styles.footer}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className={styles.ean} title="EAN">
              {product.ean}
            </span>
            <span className={styles.source}>
              Fuente: <strong>{product.source}</strong>
            </span>
          </div>
          <span style={{ 
            color: 'var(--clr-accent-gold)', 
            fontSize: '0.85rem', 
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            Ver Detalles <span aria-hidden="true">→</span>
          </span>
        </footer>
      </article>
    </Link>
  );
}
