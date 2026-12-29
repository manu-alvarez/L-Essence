"use client";
import {useEffect,useRef} from 'react';
import {mountAssist} from '@/lib/catalog/public-assist.mjs';
export default function PublicConsult({context}:{context:string}){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const target=ref.current;if(!target)return;mountAssist({target,app:'lessence',title:'Consulta de perfumería',accent:'#d4af37',context:`Producto de catálogo: ${context}. No inventes notas ni fuentes.`,question:'Explica la información disponible y distingue datos de hipótesis.'});return()=>{target.replaceChildren();}},[context]);return <div ref={ref}/>;}
