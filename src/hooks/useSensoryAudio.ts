'use client';

import { useEffect, useRef, useState } from 'react';

export function useSensoryAudio(
  themeColorHex: string | undefined, 
  expertSummary: string | undefined,
  isAiLoading: boolean
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const hasSpokenRef = useRef(false);

  // 1. Paisajes Sonoros Procedurales (Web Audio API)
  useEffect(() => {
    if (!themeColorHex) return;

    let sources: (AudioBufferSourceNode | OscillatorNode)[] = [];

    const startAudio = () => {
      if (!audioCtxRef.current) {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContext();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      if (sources.length === 0) {
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0, ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 3);
        masterGain.connect(ctx.destination);
        gainNodeRef.current = masterGain;

        // Generar "White Noise" base
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        // --- OLAS DEL MAR Y VIENTO (Procedural) ---
        const oceanNoise = ctx.createBufferSource();
        oceanNoise.buffer = buffer;
        oceanNoise.loop = true;

        const oceanFilter = ctx.createBiquadFilter();
        oceanFilter.type = 'lowpass';
        oceanFilter.frequency.value = 300; 

        // Modulador de Frecuencia (Simula el vaivén de las olas/viento)
        const lfoFreq = ctx.createOscillator();
        lfoFreq.type = 'sine';
        lfoFreq.frequency.value = 0.15; // Olas lentas
        const lfoFreqGain = ctx.createGain();
        lfoFreqGain.gain.value = 400; // Rango de barrido
        lfoFreq.connect(lfoFreqGain);
        lfoFreqGain.connect(oceanFilter.frequency);

        // Modulador de Volumen (Respiración del mar)
        const lfoVol = ctx.createOscillator();
        lfoVol.type = 'sine';
        lfoVol.frequency.value = 0.15;
        const lfoVolGain = ctx.createGain();
        lfoVolGain.gain.value = 0.5;
        const oceanGain = ctx.createGain();
        oceanGain.gain.value = 0.5; // Base
        lfoVol.connect(lfoVolGain);
        lfoVolGain.connect(oceanGain.gain);

        oceanNoise.connect(oceanFilter);
        oceanFilter.connect(oceanGain);
        oceanGain.connect(masterGain);

        oceanNoise.start();
        lfoFreq.start();
        lfoVol.start();
        
        sources.push(oceanNoise, lfoFreq, lfoVol);

        // --- PÁJAROS DE LA SELVA (Procedural) ---
        // Genera trinos aleatorios usando osciladores modulados de alta frecuencia
        const birdOsc = ctx.createOscillator();
        birdOsc.type = 'sine';
        birdOsc.frequency.value = 3000;
        
        const birdMod = ctx.createOscillator();
        birdMod.type = 'square';
        birdMod.frequency.value = 10;
        const birdModGain = ctx.createGain();
        birdModGain.gain.value = 500;
        birdMod.connect(birdModGain);
        birdModGain.connect(birdOsc.frequency);

        const birdVol = ctx.createGain();
        birdVol.gain.value = 0; // Apagado por defecto, trina aleatoriamente
        birdOsc.connect(birdVol);
        birdVol.connect(masterGain);

        birdOsc.start();
        birdMod.start();
        sources.push(birdOsc, birdMod);

        // Loop para trinos esporádicos
        const chirpInterval = setInterval(() => {
          if (ctx.state === 'running') {
            const now = ctx.currentTime;
            birdVol.gain.setValueAtTime(0, now);
            birdVol.gain.linearRampToValueAtTime(0.015, now + 0.1);
            birdVol.gain.linearRampToValueAtTime(0, now + 0.3);
            
            // Variar el tono de cada trino
            birdOsc.frequency.setValueAtTime(2000 + Math.random() * 2000, now);
          }
        }, 4000 + Math.random() * 5000); // Cada 4-9 segundos

        // Guardar el interval en un array global o ref para limpiarlo luego
        (masterGain as any).chirpInterval = chirpInterval;
        
        setIsPlaying(true);
      }
    };

    document.addEventListener('click', startAudio, { once: true });
    
    if (navigator.userActivation?.hasBeenActive) {
      startAudio();
    }

    return () => {
      if (gainNodeRef.current && audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        const gain = gainNodeRef.current;
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
        
        if ((gain as any).chirpInterval) {
          clearInterval((gain as any).chirpInterval);
        }

        setTimeout(() => {
          sources.forEach(s => {
            try { s.stop(); s.disconnect(); } catch (e) {}
          });
          gain.disconnect();
          gainNodeRef.current = null;
          setIsPlaying(false);
        }, 2000);
      }
      document.removeEventListener('click', startAudio);
    };
  }, [themeColorHex]);

  // 2. Síntesis de Voz (Web Speech API)
  useEffect(() => {
    // Solo hablamos cuando la IA termina y hay un resumen
    if (!isAiLoading && expertSummary && !hasSpokenRef.current) {
      hasSpokenRef.current = true;
      
      const speak = () => {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel(); // Detener audios anteriores
          
          const utterance = new SpeechSynthesisUtterance(expertSummary);
          utterance.lang = 'es-ES'; // O es-MX, francés (fr-FR) si queremos que suene a perfumista
          utterance.rate = 0.85; // Habla pausada y elegante
          utterance.pitch = 0.9; // Voz un poco más profunda
          
          // Buscar una voz premium si existe
          const voices = window.speechSynthesis.getVoices();
          const premiumVoice = voices.find(v => v.name.includes('Premium') || v.name.includes('Google español'));
          if (premiumVoice) utterance.voice = premiumVoice;

          window.speechSynthesis.speak(utterance);
        }
      };

      // De nuevo, requerimos interacción. Si el usuario navegó, probablemente ya hay interacción.
      if (navigator.userActivation?.hasBeenActive) {
        // Pequeño delay para que el usuario lea primero
        setTimeout(speak, 1000);
      }
    }
  }, [isAiLoading, expertSummary]);

  return { isPlaying };
}
