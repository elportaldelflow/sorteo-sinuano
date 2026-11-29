'use client';

import React, { useState, useEffect } from 'react';
import { CountdownTimer } from '@/components/CountdownTimer';
import { PrizeHero } from '@/components/PrizeHero';
import { QuickPick } from '@/components/QuickPick';
import { NumberGrid, NumeroItem } from '@/components/NumberGrid';
import { NequiCheckoutModal } from '@/components/NequiCheckoutModal';
import { Ticket, Search, ShieldCheck, HelpCircle, Phone, Lock, Sparkles, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<any>({
    title: 'Gran Rifa de Fin de Año - Sinuano Noche',
    prizeDescription: 'Moto Yamaha NMAX 0km o $15,000,000 COP en Efectivo',
    pricePerNumber: 25000,
    targetDate: '2026-12-31T22:30:00.000Z',
    lotteryName: 'Lotería Sinuano Noche',
    nequiNumber: '300 123 4567',
    nequiName: 'Tu Nombre / Rifa Oficial',
  });
  const [stats, setStats] = useState({
    total: 1001,
    disponibles: 1001,
    reservados: 0,
    vendidos: 0,
    porcentajeVendido: 0,
  });
  const [numeros, setNumeros] = useState<NumeroItem[]>([]);
  const [ganadorInfo, setGanadorInfo] = useState<any>(null);

  // Números seleccionados por el usuario
  const [selectedNumbers, setSelectedNumbers] = useState<string[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Modal para buscar boleto
  const [searchCode, setSearchCode] = useState('');
  const [isSearchingTicket, setIsSearchingTicket] = useState(false);

  const fetchSorteo = async () => {
    try {
      const res = await fetch('/api/sorteo');
      const data = await res.json();
      if (res.ok) {
        if (data.config) setConfig(data.config);
        if (data.stats) setStats(data.stats);
        if (data.numeros) setNumeros(data.numeros);
        if (data.ganadorInfo) setGanadorInfo(data.ganadorInfo);
      }
    } catch (error) {
      console.error('Error al cargar datos del sorteo:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSorteo();
    // Actualizar periódicamente el estado de los números cada 30 segundos
    const interval = setInterval(fetchSorteo, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleNumber = (num: string) => {
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== num));
    } else {
      setSelectedNumbers([...selectedNumbers, num]);
    }
  };

  const handleOrderSuccess = (order: any) => {
    // Al completar la orden, refrescamos los números
    fetchSorteo();
    setSelectedNumbers([]);
  };

  const availableNumbers = numeros
    .filter((n) => n.status === 'DISPONIBLE')
    .map((n) => n.numero);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-purple-600 selection:text-white">
      {/* Header Superior */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 px-4 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-purple-600/30">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-extrabold text-purple-400 block leading-none">
                Sorteo Oficial
              </span>
              <span className="text-base font-black text-white leading-tight">
                Sinuano Noche
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsSearchingTicket(true)}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">Consultar mi Boleto</span>
            </button>

            <Link
              href="/admin"
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
              title="Panel Administrativo"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1">
        {/* Hero Section */}
        <div className="px-4 pt-6">
          <CountdownTimer targetDate={config.targetDate} />
          <PrizeHero
            title={config.title}
            prizeDescription={config.prizeDescription}
            pricePerNumber={config.pricePerNumber}
            stats={stats}
            ganadorInfo={ganadorInfo}
          />
        </div>

        {/* Selector de la Suerte (Aleatorio) */}
        <div className="px-4">
          <QuickPick
            availableNumbers={availableNumbers}
            selectedNumbers={selectedNumbers}
            onSelect={setSelectedNumbers}
            onClear={() => setSelectedNumbers([])}
          />
        </div>

        {/* Tablero Interactivo de 1000 Números */}
        <NumberGrid
          numeros={numeros}
          selectedNumbers={selectedNumbers}
          pricePerNumber={config.pricePerNumber}
          onToggleNumber={handleToggleNumber}
          onOpenCheckout={() => setIsCheckoutOpen(true)}
        />

        {/* Preguntas Frecuentes */}
        <section className="max-w-4xl mx-auto px-4 py-16 border-t border-slate-800/80 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs uppercase font-bold text-purple-400 tracking-wider">
              Transparencia y Seguridad
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Preguntas Frecuentes
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h4 className="text-white font-bold text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ¿Cómo se elige el número ganador?
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                El sorteo se rige estrictamente por los resultados oficiales de la{' '}
                <strong>Lotería Sinuano Noche</strong> del <strong>31 de Diciembre de 2026</strong>. Si tu número coincide con las últimas cifras oficiales, ¡eres el ganador!
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h4 className="text-white font-bold text-sm flex items-center gap-2">
                <Ticket className="w-4 h-4 text-purple-400" />
                ¿Cómo recibo mi comprobante o boleto?
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Al apartar tus números y pagar por Nequi, la plataforma genera de inmediato tu <strong>Boleto Digital con código QR único</strong> y un botón directo para confirmar tu compra por WhatsApp.
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h4 className="text-white font-bold text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                ¿Cómo realizo el pago por Nequi?
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Selecciona tus números, pulsa &quot;Apartar y Pagar&quot;, copia el número de Nequi oficial, realiza la transferencia desde tu app y sube la captura de pantalla del comprobante.
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
              <h4 className="text-white font-bold text-sm flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                ¿Cómo me contactan si resulto ganador?
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Al registrar tu boleto dejas tu número de WhatsApp. Una vez publicado el resultado oficial de Sinuano Noche, la organización se comunicará inmediatamente para coordinar la entrega de tu premio.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Modal Checkout Nequi */}
      <NequiCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        selectedNumbers={selectedNumbers}
        pricePerNumber={config.pricePerNumber}
        nequiNumber={config.nequiNumber}
        nequiName={config.nequiName}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Modal Consulta de Boleto */}
      {isSearchingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 text-center space-y-4">
            <h4 className="text-white font-bold text-lg">Consulta tu Boleto Digital</h4>
            <p className="text-slate-400 text-xs">
              Ingresa el código que recibiste al apartar tus números (ej: SN-ABC12):
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchCode.trim()) {
                  window.location.href = `/boleto/${searchCode.trim().toUpperCase()}`;
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                placeholder="SN-XXXXX"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="w-full text-center tracking-widest font-mono font-bold bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white uppercase focus:outline-none focus:border-purple-500"
                required
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsSearchingTicket(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-purple-600/30"
                >
                  Buscar Boleto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-4 text-center text-xs text-slate-500 space-y-3">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Ticket className="w-4 h-4 text-purple-400" />
            <span className="font-semibold">Plataforma de Rifas Automatizadas • Sorteo Sinuano Noche</span>
          </div>

          <div className="text-slate-500">
            Sorteo oficial programado para el 31 de Diciembre de 2026.
          </div>
        </div>
      </footer>
    </div>
  );
}