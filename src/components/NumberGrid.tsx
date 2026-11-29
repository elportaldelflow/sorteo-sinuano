'use client';

import React, { useState, useMemo } from 'react';
import { Search, CheckCircle2, ShoppingBag, Eye } from 'lucide-react';
import { formatCOP } from '@/lib/utils';

export interface NumeroItem {
  id: number;
  numero: string;
  status: 'DISPONIBLE' | 'RESERVADO' | 'VENDIDO';
}

interface NumberGridProps {
  numeros: NumeroItem[];
  selectedNumbers: string[];
  pricePerNumber: number;
  onToggleNumber: (numero: string) => void;
  onOpenCheckout: () => void;
}

const RANGES = [
  { label: 'Todos', start: 0, end: 1000 },
  { label: '000 - 099', start: 0, end: 99 },
  { label: '100 - 199', start: 100, end: 199 },
  { label: '200 - 299', start: 200, end: 299 },
  { label: '300 - 399', start: 300, end: 399 },
  { label: '400 - 499', start: 400, end: 499 },
  { label: '500 - 599', start: 500, end: 599 },
  { label: '600 - 699', start: 600, end: 699 },
  { label: '700 - 799', start: 700, end: 799 },
  { label: '800 - 899', start: 800, end: 899 },
  { label: '900 - 1000', start: 900, end: 1000 },
];

export function NumberGrid({
  numeros,
  selectedNumbers,
  pricePerNumber,
  onToggleNumber,
  onOpenCheckout,
}: NumberGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRange, setActiveRange] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'DISPONIBLE' | 'SELECCIONADOS'>('TODOS');

  // Filtrado de números
  const filteredNumeros = useMemo(() => {
    return numeros.filter((item) => {
      // 1. Filtro de búsqueda
      if (searchTerm.trim()) {
        return item.numero.includes(searchTerm.trim());
      }

      // 2. Filtro de estado
      if (statusFilter === 'DISPONIBLE' && item.status !== 'DISPONIBLE') {
        return false;
      }
      if (statusFilter === 'SELECCIONADOS' && !selectedNumbers.includes(item.numero)) {
        return false;
      }

      // 3. Filtro por rango
      const numInt = parseInt(item.numero, 10);
      const range = RANGES[activeRange];
      return numInt >= range.start && numInt <= range.end;
    });
  }, [numeros, searchTerm, activeRange, statusFilter, selectedNumbers]);

  const totalAmount = selectedNumbers.length * pricePerNumber;

  return (
    <div className="max-w-6xl mx-auto px-4 pb-28">
      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl mb-6 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Input de Búsqueda */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar un número (ej: 0345, 0777)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700/80 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Filtro rápido por Estado */}
          <div className="flex items-center gap-2 bg-slate-800/60 p-1.5 rounded-2xl border border-slate-700/50 self-start md:self-auto">
            <button
              onClick={() => setStatusFilter('TODOS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === 'TODOS'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setStatusFilter('DISPONIBLE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === 'DISPONIBLE'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Disponibles
            </button>
            <button
              onClick={() => setStatusFilter('SELECCIONADOS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === 'SELECCIONADOS'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Elegidos ({selectedNumbers.length})
            </button>
          </div>
        </div>

        {/* Pestañas de Rangos por Centenas (si no hay término de búsqueda activo) */}
        {!searchTerm && statusFilter !== 'SELECCIONADOS' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
            {RANGES.map((range, idx) => (
              <button
                key={range.label}
                onClick={() => setActiveRange(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  activeRange === idx
                    ? 'bg-purple-600/30 border border-purple-500/60 text-purple-200 font-bold'
                    : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400 border border-slate-700/30'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        )}

        {/* Leyenda de Estados */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-slate-800 border border-emerald-500/50 inline-block"></span>
              <span>Disponible</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-purple-600 border border-purple-400 inline-block"></span>
              <span className="text-purple-300 font-semibold">Seleccionado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-amber-500/20 border border-amber-500/40 inline-block"></span>
              <span>En reserva (15m)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-slate-900/90 border border-slate-800 opacity-60 inline-block line-through"></span>
              <span>Vendido</span>
            </div>
          </div>

          <div className="text-slate-400 text-xs">
            Mostrando <strong>{filteredNumeros.length}</strong> números
          </div>
        </div>
      </div>

      {/* Grilla de Números */}
      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2 sm:gap-2.5">
        {filteredNumeros.map((item) => {
          const isSelected = selectedNumbers.includes(item.numero);
          const isAvailable = item.status === 'DISPONIBLE';
          const isReserved = item.status === 'RESERVADO';
          const isSold = item.status === 'VENDIDO';

          let buttonClasses = 'h-11 sm:h-12 rounded-xl text-xs sm:text-sm font-mono font-bold flex flex-col items-center justify-center transition-all duration-150 ';

          if (isSelected) {
            buttonClasses += 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white border-2 border-purple-300 shadow-lg shadow-purple-600/40 scale-105 z-10';
          } else if (isAvailable) {
            buttonClasses += 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/80 hover:border-purple-500/50 active:scale-95 cursor-pointer';
          } else if (isReserved) {
            buttonClasses += 'bg-amber-500/10 text-amber-400/90 border border-amber-500/30 cursor-not-allowed opacity-80';
          } else if (isSold) {
            buttonClasses += 'bg-slate-900/60 text-slate-600 border border-slate-800/60 line-through cursor-not-allowed select-none opacity-50';
          }

          return (
            <button
              key={item.id}
              onClick={() => isAvailable && onToggleNumber(item.numero)}
              disabled={!isAvailable && !isSelected}
              className={buttonClasses}
              title={
                isSelected
                  ? 'Clic para desmarcar'
                  : isAvailable
                  ? `Clic para elegir el número ${item.numero}`
                  : isReserved
                  ? 'Número temporalmente reservado'
                  : 'Número vendido'
              }
            >
              <span>{item.numero}</span>
              {isSelected && <span className="text-[9px] font-sans font-normal opacity-90 leading-none">✓</span>}
            </button>
          );
        })}
      </div>

      {filteredNumeros.length === 0 && (
        <div className="text-center py-16 bg-slate-900/50 rounded-3xl border border-slate-800 mt-4">
          <Eye className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h4 className="text-white font-bold text-lg">No encontramos números con esos filtros</h4>
          <p className="text-slate-400 text-sm mt-1">Prueba con otra búsqueda o selecciona &quot;Todos&quot;.</p>
        </div>
      )}

      {/* Barra Flotante Inferior de Compra (Checkout Bar) */}
      {selectedNumbers.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 max-w-4xl mx-auto z-40 animate-in fade-in slide-in-from-bottom-6 duration-300">
          <div className="bg-slate-950/95 backdrop-blur-xl border-2 border-purple-500/80 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-left w-full sm:w-auto">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-purple-600/30">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold text-base sm:text-lg">
                    {selectedNumbers.length} {selectedNumbers.length === 1 ? 'Número' : 'Números'}
                  </span>
                  <span className="bg-purple-500/20 text-purple-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-purple-500/30">
                    Nequi
                  </span>
                </div>
                <div className="text-emerald-400 font-extrabold text-lg sm:text-xl font-mono">
                  Total: {formatCOP(totalAmount)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={onOpenCheckout}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <span>Apartar y Pagar con Nequi</span>
                <CheckCircle2 className="w-5 h-5 text-slate-950" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}