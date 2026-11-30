'use client';

import React from 'react';
import { Trophy, ShieldCheck, Zap, Sparkles, Award } from 'lucide-react';
import { formatCOP } from '@/lib/utils';

interface PrizeHeroProps {
  title: string;
  prizeDescription: string;
  pricePerNumber: number;
  stats: {
    total: number;
    disponibles: number;
    reservados: number;
    vendidos: number;
    porcentajeVendido: number;
  };
  ganadorInfo?: {
    numero: string;
    nombre: string;
    telefono: string;
    codigoBoleto: string;
  } | null;
}

export function PrizeHero({
  title,
  prizeDescription,
  pricePerNumber,
  stats,
  ganadorInfo,
}: PrizeHeroProps) {
  return (
    <div className="relative overflow-hidden pt-6 pb-10">
      {/* Ganador Banner si ya se definió */}
      {ganadorInfo && (
        <div className="max-w-4xl mx-auto mb-8 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 border-2 border-yellow-400/80 rounded-3xl p-6 text-center shadow-[0_0_50px_rgba(234,179,8,0.3)] animate-pulse">
          <div className="inline-flex items-center gap-2 bg-yellow-400 text-slate-950 font-black text-xs px-4 py-1.5 rounded-full uppercase tracking-wider mb-3">
            <Award className="w-4 h-4" /> ¡Tenemos Ganador Oficial!
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white">
            Número Ganador: <span className="text-yellow-400 font-mono tracking-widest">{ganadorInfo.numero}</span>
          </h2>
          <p className="text-slate-300 text-lg mt-2">
            Felicitaciones a <strong className="text-yellow-300 font-semibold">{ganadorInfo.nombre}</strong>{' '}
            (Boleto: {ganadorInfo.codigoBoleto})
          </p>
        </div>
      )}

      {/* Hero Principal */}
      <div className="max-w-4xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs sm:text-sm font-semibold tracking-wide">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>Sorteo Oficial El Portal Del Flow • Fin de Año 2026</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
          {title}
        </h1>

        <div className="inline-block relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur opacity-30"></div>
          <div className="relative bg-slate-900/90 border border-slate-700/80 rounded-3xl px-6 py-5 sm:px-10 sm:py-6 shadow-2xl">
            <span className="block text-xs uppercase tracking-widest text-slate-400 font-bold mb-1">
              Premio Mayor
            </span>
            <div className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-400 flex items-center justify-center gap-3">
              <Trophy className="w-7 h-7 sm:w-10 sm:h-10 text-yellow-400 shrink-0" />
              <span>{prizeDescription}</span>
            </div>
            <div className="mt-3 flex items-center justify-center gap-4 text-sm text-slate-300">
              <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold px-3 py-1 rounded-xl">
                Valor número: {formatCOP(pricePerNumber)}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-400 font-medium">1,000 números (0000 - 1000)</span>
            </div>
          </div>
        </div>

        {/* Barra de progreso de ventas */}
        <div className="max-w-xl mx-auto bg-slate-900/70 border border-slate-800 rounded-2xl p-4 shadow-lg text-left">
          <div className="flex justify-between items-center text-xs sm:text-sm font-semibold text-slate-300 mb-2">
            <span>Progreso de Boletos</span>
            <span className="text-purple-400 font-bold">
              {stats.vendidos} vendidos ({stats.porcentajeVendido}%)
            </span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700/50">
            <div
              className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.max(stats.porcentajeVendido, 4)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
            <span>Disponibles: <strong className="text-emerald-400">{stats.disponibles}</strong></span>
            <span>Reservados: <strong className="text-amber-400">{stats.reservados}</strong></span>
            <span>Vendidos: <strong className="text-slate-300">{stats.vendidos}</strong></span>
          </div>
        </div>

        {/* Garantías / Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/50 px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Basado en Lotería Sinuano Noche</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/50 px-3.5 py-1.5 rounded-full">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>Pago directo con Nequi</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800/60 border border-slate-700/50 px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span>Boleto digital con QR inmediato</span>
          </div>
        </div>
      </div>
    </div>
  );
}