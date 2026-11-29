'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Clock,
  Sparkles,
  Printer,
  Share2,
  Calendar,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { formatCOP, buildWhatsAppLink } from '@/lib/utils';

interface DigitalTicketProps {
  order: {
    id: string;
    code: string;
    buyerName: string;
    buyerPhone: string;
    buyerEmail?: string | null;
    totalAmount: number;
    status: string;
    paymentReference?: string | null;
    createdAt: string;
    numeros: string[];
  };
  sorteo: {
    title: string;
    prizeDescription: string;
    targetDate: string;
    lotteryName: string;
    nequiNumber: string;
  };
}

export function DigitalTicket({ order, sorteo }: DigitalTicketProps) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const isApproved = order.status === 'APROBADO';
  const isPending = order.status === 'PENDIENTE';
  const isRejected = order.status === 'RECHAZADO';

  useEffect(() => {
    // Generar código QR apuntando a este boleto
    const currentUrl = typeof window !== 'undefined' ? window.location.href : `https://sorteosinuano.com/boleto/${order.code}`;
    QRCode.toDataURL(currentUrl, {
      width: 200,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    }).then(setQrUrl);

    // Lanzar confeti si el boleto ya está aprobado
    if (isApproved) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  }, [order.code, isApproved]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Contenedor del Boleto Estilo Ticket Físico */}
      <div className="relative bg-slate-900 border-2 border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl print:border-black print:text-black print:shadow-none">
        {/* Cabecera del Ticket */}
        <div className="bg-gradient-to-r from-purple-900/60 via-indigo-900/60 to-purple-900/60 p-6 border-b border-dashed border-slate-700 text-center relative">
          <div className="inline-flex items-center gap-1.5 bg-yellow-400 text-slate-950 text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Boleto Digital Oficial
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight">
            {sorteo.title}
          </h2>
          <p className="text-slate-300 text-xs mt-1">
            Juega con: <strong className="text-yellow-400 font-semibold">{sorteo.lotteryName}</strong>
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              <span>31 de Diciembre de 2026</span>
            </div>
            <span>•</span>
            <span className="font-mono font-bold text-white">Código: {order.code}</span>
          </div>
        </div>

        {/* Estado del Boleto */}
        <div className="p-6 space-y-6">
          <div className="text-center">
            {isApproved && (
              <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 p-4 rounded-2xl flex flex-col items-center justify-center gap-1">
                <div className="flex items-center gap-2 text-base font-black uppercase tracking-wide">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>¡Boleto Verificado y Pagado!</span>
                </div>
                <span className="text-xs text-slate-400">
                  Participa oficialmente por el premio mayor con la Lotería Sinuano Noche
                </span>
              </div>
            )}

            {isPending && (
              <div className="bg-amber-500/10 border border-amber-500/40 text-amber-400 p-4 rounded-2xl flex flex-col items-center justify-center gap-1">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                  <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                  <span>Pendiente de Verificación Nequi</span>
                </div>
                <span className="text-xs text-slate-400">
                  Tus números están reservados. En breve el administrador confirmará tu pago.
                </span>
              </div>
            )}

            {isRejected && (
              <div className="bg-rose-500/10 border border-rose-500/40 text-rose-400 p-4 rounded-2xl flex flex-col items-center justify-center gap-1">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Boleto Cancelado</span>
                </div>
                <span className="text-xs text-slate-400">
                  Esta orden no fue completada o el comprobante no coincide.
                </span>
              </div>
            )}
          </div>

          {/* Números en Grande */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 text-center">
            <span className="text-xs uppercase font-bold text-slate-400 tracking-wider block mb-3">
              Tus Números de la Suerte ({order.numeros.length})
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {order.numeros.map((num) => (
                <div
                  key={num}
                  className="bg-gradient-to-br from-purple-600 to-indigo-600 text-white font-mono font-black text-xl sm:text-2xl px-4 py-2 rounded-2xl shadow-lg border border-purple-400/50"
                >
                  {num}
                </div>
              ))}
            </div>
          </div>

          {/* Premio y Detalles del Comprador */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Titular</span>
              <span className="text-white font-semibold text-sm block mt-0.5">{order.buyerName}</span>
              <span className="text-slate-400 text-[11px]">{order.buyerPhone}</span>
            </div>

            <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Pagado</span>
              <span className="text-emerald-400 font-mono font-bold text-sm block mt-0.5">
                {formatCOP(order.totalAmount)}
              </span>
              <span className="text-slate-400 text-[11px]">Vía Nequi</span>
            </div>
          </div>

          {/* Código QR de Autenticidad */}
          <div className="border-t border-dashed border-slate-800 pt-5 flex items-center justify-between gap-4">
            <div className="text-left text-xs space-y-1">
              <span className="font-bold text-white block">Código QR de Autenticidad</span>
              <p className="text-slate-400 text-[11px]">
                Escanea para consultar la validez de este boleto en línea en tiempo real.
              </p>
              <span className="text-[10px] font-mono text-purple-400 block">ID: {order.id.slice(0, 13)}</span>
            </div>

            {qrUrl && (
              <div className="bg-white p-2 rounded-xl shrink-0 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt="QR Boleto" className="w-20 h-20" />
              </div>
            )}
          </div>
        </div>

        {/* Acciones del Boleto (Ocultas en impresión) */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Boleto</span>
          </button>

          <a
            href={buildWhatsAppLink({
              sellerPhone: sorteo.nequiNumber,
              buyerName: order.buyerName,
              orderCode: order.code,
              numeros: order.numeros,
              total: order.totalAmount,
              ticketUrl: typeof window !== 'undefined' ? window.location.href : '',
            })}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/30"
          >
            <Send className="w-4 h-4" />
            <span>Consultar por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}