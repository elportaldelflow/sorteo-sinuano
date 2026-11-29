'use client';

import React, { useState } from 'react';
import { RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AdminResetSectionProps {
  pin: string;
  onResetComplete: () => void;
}

export function AdminResetSection({ pin, onResetComplete }: AdminResetSectionProps) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleReset = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMsg({ text: data.message || 'Todos los números han sido liberados.', type: 'success' });
        setConfirming(false);
        onResetComplete();
      } else {
        setMsg({ text: data.error || 'Error al reiniciar la rifa.', type: 'error' });
      }
    } catch (err: any) {
      setMsg({ text: err.message || 'Error de conexión', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
          <RotateCcw className="w-4 h-4" /> Zona de Reinicio y Nueva Dinámica
        </span>
        <h3 className="text-2xl font-black text-white">
          Comenzar una Nueva Rifa / Liberar Números
        </h3>
        <p className="text-slate-400 text-xs sm:text-sm max-w-xl">
          Cuando finalice tu sorteo actual o desees lanzar un nuevo premio, puedes reiniciar la cuadrícula. Esto devolverá todos los números (0000 al 1000) al estado <strong>DISPONIBLE</strong> y limpiará el ganador anterior.
        </p>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            msg.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/40 text-rose-300'
          }`}
        >
          {msg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-rose-400" />}
          <span>{msg.text}</span>
        </div>
      )}

      {!confirming ? (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-rose-600/20 transition-all active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Liberar Todos los Números para Nuevo Sorteo</span>
          </button>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-rose-950/40 border-2 border-rose-500/60 max-w-lg space-y-4">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>¿Estás completamente seguro?</span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">
            Todos los números volverán a estar 100% libres de inmediato para que nuevos compradores puedan adquirirlos.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => setConfirming(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleReset}
              className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Reiniciando...' : 'Sí, Liberar Números y Empezar Nueva Rifa'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}