'use client';

import React, { useState } from 'react';
import { Trophy, Phone } from 'lucide-react';

interface AdminWinnerSectionProps {
  pin: string;
  config: any;
  initialWinner: any;
  onWinnerUpdated: () => void;
}

export function AdminWinnerSection({ pin, config, initialWinner, onWinnerUpdated }: AdminWinnerSectionProps) {
  const [winningInput, setWinningInput] = useState(config?.winningNumber || '');
  const [winnerResult, setWinnerResult] = useState<any>(initialWinner);
  const [savingWinner, setSavingWinner] = useState(false);

  const handleSaveWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWinner(true);
    try {
      const res = await fetch('/api/admin/ganador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winningNumber: winningInput, pin }),
      });
      const data = await res.json();
      if (res.ok) {
        setWinnerResult(data.ganador);
        onWinnerUpdated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingWinner(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border-2 border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-400 uppercase tracking-wider">
          <Trophy className="w-4 h-4" />
          <span>Resultado Oficial Lotería</span>
        </div>
        <h3 className="text-2xl font-black text-white">
          Registrar Número Ganador de {config?.lotteryName || 'la Lotería'}
        </h3>
        <p className="text-slate-400 text-xs sm:text-sm max-w-xl">
          Al publicarse el resultado oficial de la lotería, digita aquí el número ganador. El sistema buscará quién lo compró y te permitirá escribirle de inmediato por WhatsApp.
        </p>
      </div>

      <form onSubmit={handleSaveWinner} className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          maxLength={4}
          placeholder="Ej: 0542"
          value={winningInput}
          onChange={(e) => setWinningInput(e.target.value)}
          className="w-36 bg-slate-800 border-2 border-purple-500/60 rounded-xl px-4 py-2.5 text-center text-2xl font-mono font-black text-yellow-400 focus:outline-none"
        />

        <button
          type="submit"
          disabled={savingWinner}
          className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-yellow-500/20 whitespace-nowrap active:scale-95 disabled:opacity-50"
        >
          {savingWinner ? 'Verificando...' : 'Asignar y Notificar Ganador'}
        </button>
      </form>

      {winnerResult && (
        <div className="mt-6 p-5 rounded-2xl bg-yellow-500/10 border-2 border-yellow-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 font-black flex items-center justify-center shrink-0 shadow-lg">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="text-xs text-yellow-400 font-bold uppercase tracking-wider">
                ¡Ganador Confirmado!
              </div>
              <div className="text-xl font-black text-white">
                {winnerResult.nombre} (Número: {winnerResult.numero})
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Boleto: <strong className="text-purple-300 font-mono">{winnerResult.codigoBoleto}</strong> • Teléfono: {winnerResult.telefono}
              </div>
            </div>
          </div>

          {winnerResult.telefono && (
            <a
              href={`https://wa.me/57${winnerResult.telefono.replace(/\D/g, '')}?text=¡Felicitaciones ${encodeURIComponent(winnerResult.nombre)}! Eres el ganador oficial de la rifa por: ${encodeURIComponent(config?.prizeDescription || 'el premio')} con el número ${winnerResult.numero}.`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/30 whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              <span>Contactar Ganador por WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}