'use client';

import React from 'react';
import { Sparkles, Dices, RotateCcw } from 'lucide-react';

interface QuickPickProps {
  availableNumbers: string[];
  selectedNumbers: string[];
  onSelect: (numbers: string[]) => void;
  onClear: () => void;
}

export function QuickPick({
  availableNumbers,
  selectedNumbers,
  onSelect,
  onClear,
}: QuickPickProps) {
  const pickRandom = (count: number) => {
    if (availableNumbers.length === 0) return;

    // Obtener números no seleccionados aún
    const pool = availableNumbers.filter((n) => !selectedNumbers.includes(n));
    if (pool.length === 0) return;

    // Barajar
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const picked = shuffled.slice(0, Math.min(count, shuffled.length));

    // Agregar a la selección actual
    const updated = Array.from(new Set([...selectedNumbers, ...picked]));
    onSelect(updated);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl max-w-3xl mx-auto mb-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Dices className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm sm:text-base flex items-center gap-1.5">
              <span>¿Indeciso? Elige tus Números de la Suerte</span>
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </h3>
            <p className="text-slate-400 text-xs">
              Selecciona varios números al azar con un solo clic
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => pickRandom(1)}
            disabled={availableNumbers.length === 0}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-purple-600 hover:text-white border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-all duration-200 disabled:opacity-50 active:scale-95"
          >
            +1 al azar
          </button>
          <button
            onClick={() => pickRandom(3)}
            disabled={availableNumbers.length < 3}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-purple-600 hover:text-white border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-all duration-200 disabled:opacity-50 active:scale-95"
          >
            +3 al azar
          </button>
          <button
            onClick={() => pickRandom(5)}
            disabled={availableNumbers.length < 5}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-purple-600 hover:text-white border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-all duration-200 disabled:opacity-50 active:scale-95"
          >
            +5 al azar
          </button>
          <button
            onClick={() => pickRandom(10)}
            disabled={availableNumbers.length < 10}
            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all duration-200 disabled:opacity-50 shadow-md shadow-purple-600/30 active:scale-95"
          >
            +10 de la suerte
          </button>

          {selectedNumbers.length > 0 && (
            <button
              onClick={onClear}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95"
              title="Borrar selección"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}