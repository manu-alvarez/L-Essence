'use client';

import { useState } from 'react';
import {appPath} from '@/lib/app-path';
import SearchBar from '@/components/SearchBar/SearchBar';
import ProductCard from '@/components/ProductCard/ProductCard';
import { ProductCardSkeleton } from '@/components/Skeleton/Skeleton';
import SensoryBackground from '@/components/SensoryBackground/SensoryBackground';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import styles from './page.module.css';

interface Product {
  id: string;
  ean: string;
  name: string;
  brand: string | null;
  category: string | null;
  description: string | null;
  imageUrl: string | null;
  source: string;
  isCached?: boolean;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 40, filter: 'blur(10px)' },
  show: { 
    opacity: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 80, damping: 20 } 
  }
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery,setLastQuery]=useState('');const [lastMode,setLastMode]=useState<'ean'|'name'>('name');const [page,setPage]=useState(1);const [count,setCount]=useState(0);

  const handleSearch = async (query: string, mode: 'ean' | 'name', requestedPage=1) => {
    setLastQuery(query);setLastMode(mode);setPage(requestedPage);
    setIsLoading(true);
    setError(null);
    setProducts([]);
    setHasSearched(true);

    try {
      const res = await fetch(appPath(`/api/search?q=${encodeURIComponent(query)}&type=${mode}&page=${requestedPage}`));
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'No se pudo contactar con los archivos perfumistas.');
      }

      setProducts(data.products || []);setCount(data.count || 0);
    } catch (err: any) {
      setError(err.message || 'Error de conexión estelar.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.backgroundLayer}>
        <SensoryBackground themeColor="var(--clr-accent-gold)" />
      </div>
      <div className={styles.vignette}></div>

      <motion.div 
        className={styles.contentWrapper}
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.header className={styles.header} variants={itemVariants}>
          <span className={styles.brandEyebrow}>Maison d'Essence</span>
          <h1 className={styles.title}>
            L'Essence <span>EAN</span>
          </h1>
          <p className={styles.subtitle}>
            El motor de búsqueda de alta precisión para la perfumería de autor y cosmética global.
          </p>
        </motion.header>

        <motion.div variants={itemVariants} style={{ width: '100%' }}>
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </motion.div>

        <AnimatePresence>
          {hasSearched && (
            <motion.section 
              className={styles.resultsArea} 
              aria-live="polite"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            >
              {isLoading && (
                <>
                  <ProductCardSkeleton />
                  <ProductCardSkeleton />
                </>
              )}
              
              {error && (
                <div className={styles.error} role="alert">
                  {error}
                </div>
              )}

              {!isLoading && !error && products.length > 0 && products.map(p => (
                <motion.div 
                  key={p.ean || p.id} 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ type: 'spring' }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}

              {!isLoading && !error && products.length === 0 && (
                <div className={styles.error} style={{ background: 'transparent', border: 'none', color: 'var(--clr-text-muted)' }}>
                  Ninguna esencia coincide con estos parámetros.
                </div>
              )}
              {!isLoading && !error && lastMode==='name' && count>12 && <nav aria-label="Páginas de resultados" style={{display:"flex",justifyContent:"center",gap:"1rem"}}><button disabled={page<=1} onClick={()=>handleSearch(lastQuery,lastMode,page-1)}>← Anterior</button><span>Página {page}</span><button disabled={page*12>=count} onClick={()=>handleSearch(lastQuery,lastMode,page+1)}>Siguiente →</button></nav>}
            </motion.section>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
