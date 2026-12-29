'use client';

import { use, useEffect, useState } from 'react';
import {appPath} from '@/lib/app-path';
import Link from 'next/link';
import { documentedProfile } from '@/lib/catalog/profiles.mjs';
import PublicConsult from '@/components/PublicConsult/PublicConsult';
import { useCollectionStore } from '@/lib/store';
import SensoryBackground from '@/components/SensoryBackground/SensoryBackground';
import { motion, type Variants } from 'framer-motion';
import {useSensoryAudio} from '@/hooks/useSensoryAudio';
import styles from './page.module.css';

interface Accord {
  name: string;
  color: string;
  percentage: number;
}

interface OlfactoryProfile {
  themeColorHex?: string;
  olfactoryFamily?: string;
  topNotes?: string[];
  heartNotes?: string[];
  baseNotes?: string[];
  expertSummary?: string;
  mainAccords?: Accord[];
}

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
};


function MainAccordsBar({ accords }: { accords: Accord[] }) {
  if (!accords || accords.length === 0) return null;
  return (
    <div className={styles.mainAccordsContainer}>
      <div className={styles.accordTitle}>Acordes Principales</div>
      {accords.map((a, i) => (
        <div key={i} className={styles.accordBarWrapper}>
          <div 
            className={styles.accordBarFill} 
            style={{ width: `${a.percentage}%`, backgroundColor: a.color }}
          >
            <span className={styles.accordBarText}>{a.name}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function NoteOrb({ note }: { note: string }) {
  // 1. Limpiar texto de emojis y espacios (Soporta Emojis Unicode modernos)
  const textOnly = note.replace(/[^\p{L}\p{N}\s]/gu, '').trim();

  
  // 2. Cargar instantáneamente la imagen local si existe, o usar el fallback de lujo


  return (
    <div className={styles.noteOrbWrapper} title={note}>
      <div className={styles.noteOrb}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span aria-hidden="true" style={{fontSize:"1.4rem"}}>✦</span>
      </div>
      <span className={styles.noteOrbText}>{note}</span>
    </div>
  );
}

function Soundscape(){const {isPlaying}=useSensoryAudio('#d4af37',undefined,false);return <span role="status">{isPlaying?'Ambiente activo':'Preparando ambiente'}</span>;}
export default function ProductDetail({ params }: { params: Promise<{ ean: string }> }) {
  const { ean } = use(params);
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sound,setSound]=useState(false);



  const { addFavorite, removeFavorite, isFavorite } = useCollectionStore();

  const documented = product ? documentedProfile({code:product.ean,name:product.name,brand:product.brand}) : null;
  const object: OlfactoryProfile = documented ? {olfactoryFamily:documented.family} : {};
  const themeColor = 'var(--clr-accent-gold)';
  useEffect(() => {
    let isMounted = true;
    async function fetchProduct() {
      try {
        const res = await fetch(appPath(`/api/search?q=${encodeURIComponent(ean)}&type=ean`));
        if (!res.ok) throw new Error('Not found');
        const data = await res.json();
        const p = data.products?.[0];
        
        if (isMounted) {
          setProduct(p);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchProduct();
    
    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ean]);

  if (isLoading) {
    return <div className={styles.container} style={{ justifyContent: 'center', alignItems: 'center' }}>Cargando esencia...</div>;
  }

  if (!product) {
    return (
      <div className={styles.container} style={{ justifyContent: 'center', alignItems: 'center' }}>
        <Link href="/" className={styles.backBtn}>← Volver</Link>
        <h1>Perfume no encontrado</h1>
      </div>
    );
  }

  return (
    <div className={styles.container} style={{ '--theme-color': themeColor } as React.CSSProperties}>
      
      {/* Motor 3D de WebGL Sensorial alimentado por el color de la IA */}
      <SensoryBackground themeColor={themeColor} />
      
      <Link href="/" className={styles.backBtn}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Regresar al Origen
      </Link>

      <motion.main 
        className={styles.content}
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        {/* COLUMNA IZQUIERDA: EL PEDESTAL DE LUZ */}
        <motion.section className={styles.imageSection} variants={fadeUp}>
          {product.imageUrl ? (
            <div className={styles.bottleDisplay}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.imageUrl} alt={product.name} className={styles.bottleImage} />
            </div>
          ) : (
            <div className={styles.bottlePlaceholder}>
              Esencia sin imagen
            </div>
          )}
        </motion.section>

        {/* COLUMNA DERECHA: INFO EDITORIAL Y AROMA CARDS */}
        <section className={styles.infoSection}>
          <motion.header className={styles.header} variants={fadeUp}>
            <div className={styles.brandRow}>
              <span className={styles.brand}>{product.brand || 'L\'Essence'}</span>
              
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (isFavorite(product.ean)) removeFavorite(product.ean);
                  else {
                    addFavorite({
                      ean: product.ean,
                      name: product.name,
                      brand: product.brand,
                      imageUrl: product.imageUrl,
                      savedAt: Date.now()
                    });
                  }
                }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: isFavorite(product.ean) ? 'var(--theme-color)' : 'var(--clr-text-muted)'
                }}
                aria-label="Toggle Favorite"
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill={isFavorite(product.ean) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </motion.button>
            </div>
            <h1 className={styles.title}>{product.name}</h1>
            <span className={styles.category}>{object?.olfactoryFamily || product.category || 'Destilando esencia...'}</span>
          </motion.header>

          <motion.article className={styles.aiSection} variants={fadeUp}>
            <div className={styles.aiHeader}>
              <svg className={styles.aiIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              <h2 className={styles.aiTitle}>Perfil Sinestésico</h2>
              {!documented && <span className={styles.typingEffect}>Sin ficha oficial verificada</span>}
            </div>

            {object?.expertSummary && (
              <motion.p 
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className={styles.expertSummary}
              >
                "{object.expertSummary}"
              </motion.p>
            )}

            {documented ? <p><a href={documented.url} target="_blank" rel="noopener noreferrer">{documented.source}</a></p> : <p>No conocemos las notas exactas de este perfume; no las inventamos.</p>}
            <MainAccordsBar accords={object?.mainAccords || []} />

            {documented && <div className={styles.notesGrid}>
              <div className={styles.noteCard}>
                <span className={styles.noteLabel}>Notas documentadas</span>
                <div className={styles.noteValues}>{documented.notes.map(n=><NoteOrb key={n} note={n}/>)}</div>
              </div>
            </div>}
            <button type="button" onClick={()=>setSound(v=>!v)}>{sound?'Silenciar ambiente':'Activar ambiente sensorial'}</button>{sound&&<Soundscape/>}
            <PublicConsult context={`${product.brand || ""} ${product.name}`} />
          </motion.article>
        </section>

      </motion.main>
    </div>
  );
}
