'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownProps {
  targetDate: string;
}

export function CountdownTimer({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    dias: 0,
    horas: 0,
    minutos: 0,
    segundos: 0,
    finalizado: false,
  });

  useEffect(() => {
    const target = new Date(targetDate).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = target - now;

      if (distance < 0) {
        setTimeLeft({ dias: 0, horas: 0, minutos: 0, segundos: 0, finalizado: true });
        return;
      }

      const dias = Math.floor(distance / (1000 * 60 * 60 * 24));
      const horas = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutos = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const segundos = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft({ dias, horas, minutos, segundos, finalizado: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft.finalizado) {
    return (
      <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 py-3 px-6 rounded-2xl flex items-center justify-center gap-2 font-medium">
        <span>¡El sorteo ha finalizado! Consulta el número ganador abajo.</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-5 shadow-2xl">
      <div className="flex items-center justify-center gap-2 text-slate-400 text-sm mb-4">
        <Clock className="w-4 h-4 text-purple-400 animate-pulse" />
        <span className="font-semibold tracking-wide uppercase text-xs">
          Gran Sorteo El Portal Del Flow: 25 de Diciembre de 2026
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
        <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 shadow-inner">
          <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {String(timeLeft.dias).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase mt-1">Días</div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 shadow-inner">
          <div className="text-2xl sm:text-4xl font-extrabold text-purple-400 tracking-tight">
            {String(timeLeft.horas).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase mt-1">Horas</div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 shadow-inner">
          <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {String(timeLeft.minutos).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase mt-1">Minutos</div>
        </div>

        <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 shadow-inner">
          <div className="text-2xl sm:text-4xl font-extrabold text-emerald-400 tracking-tight">
            {String(timeLeft.segundos).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase mt-1">Segundos</div>
        </div>
      </div>
    </div>
  );
}