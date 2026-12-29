'use client';

import { useState,useRef,useEffect } from 'react';
import {setupCamera} from '@/lib/catalog/camera.js';
import {validEAN} from '@/lib/catalog/catalog.mjs';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (query: string, mode: 'ean' | 'name') => void;
  isLoading: boolean;
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const dialog=useRef<HTMLDialogElement>(null),video=useRef<HTMLVideoElement>(null),status=useRef<HTMLParagraphElement>(null),open=useRef<HTMLButtonElement>(null),close=useRef<HTMLButtonElement>(null);const callback=useRef(onSearch);callback.current=onSearch;
  useEffect(()=>{if(!dialog.current||!video.current||!status.current||!open.current||!close.current)return;return setupCamera(dialog.current,video.current,status.current,open.current,close.current,(value:string)=>{setQuery(value);setMode('ean');callback.current(value,'ean')});},[]);
  const [mode, setMode] = useState<'ean' | 'name'>('ean');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQuery = query.trim();
    if (cleanQuery && !isLoading) {
      // Auto-detección: si contiene letras, forzamos la búsqueda por nombre
      const isName = /[a-zA-Z]/.test(cleanQuery);
      const finalMode = isName ? 'name' : mode;
      if(finalMode==='ean'&&!validEAN(cleanQuery)){e.currentTarget.querySelector('input')?.setCustomValidity('EAN-13 no válido.');e.currentTarget.querySelector('input')?.reportValidity();return;}
      
      // Actualizamos el estado visual para que el usuario sepa que lo hemos corregido
      if (isName && mode === 'ean') {
        setMode('name');
      }
      
      onSearch(cleanQuery, finalMode);
    }
  };

  return (
    <form className={styles.searchContainer} onSubmit={handleSubmit}>
      <div className={styles.inputWrapper}>
        <input
          type="text"
          className={styles.searchInput}
          placeholder={mode === 'ean' ? 'Introduce código EAN (13 dígitos)...' : 'Introduce nombre del perfume...'}
          value={query}
          onChange={(e) => {e.target.setCustomValidity('');setQuery(e.target.value)}}
          disabled={isLoading}
          aria-label="Buscar perfume"
        />
        <button 
          type="submit" 
          className={styles.searchButton}
          disabled={isLoading || !query.trim()}
          aria-label="Buscar"
        >
          {isLoading ? '...' : 'Buscar'}
        </button>
      </div>
      
      <div className={styles.options} role="group" aria-label="Modo de búsqueda">
        <button
          type="button"
          className={`${styles.optionBtn} ${mode === 'ean' ? styles.active : ''}`}
          onClick={() => setMode('ean')}
        >
          EAN
        </button>
        <button
          type="button"
          className={`${styles.optionBtn} ${mode === 'name' ? styles.active : ''}`}
          onClick={() => setMode('name')}
        >
          Nombre
        </button>
        <button ref={open} type="button" className={styles.optionBtn} disabled={isLoading}>Escanear EAN</button>
      </div>
      <dialog ref={dialog} style={{padding:'1rem',maxWidth:'90vw',background:'#111820',color:'white',border:'1px solid #d4af37'}}><video ref={video} playsInline muted style={{width:'100%'}}/><p ref={status} role="status"/><button ref={close} type="button">Cerrar cámara</button></dialog>
    </form>
  );
}
