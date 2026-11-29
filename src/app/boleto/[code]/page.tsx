export const dynamic = 'force-dynamic';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { DigitalTicket } from '@/components/DigitalTicket';
import { ArrowLeft, Ticket } from 'lucide-react';

interface Props {
  params: Promise<{ code: string }>;
}


export default async function BoletoPage({ params }: Props) {
  const { code } = await params;

  const order = await prisma.order.findUnique({
    where: { code },
    include: {
      numeros: {
        select: {
          numero: true,
          status: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const sorteo = await prisma.sorteoConfig.findUnique({
    where: { id: 'default' },
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Navegación Superior */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30 px-4 py-3 print:hidden">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Sorteo</span>
          </Link>

          <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
            <Ticket className="w-4 h-4" />
            <span>Sorteo Sinuano Noche</span>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 flex items-center justify-center">
        <DigitalTicket
          order={{
            id: order.id,
            code: order.code,
            buyerName: order.buyerName,
            buyerPhone: order.buyerPhone,
            buyerEmail: order.buyerEmail,
            totalAmount: order.totalAmount,
            status: order.status,
            paymentReference: order.paymentReference,
            createdAt: order.createdAt.toISOString(),
            numeros: order.numeros.map((n) => n.numero),
          }}
          sorteo={{
            title: sorteo?.title || 'Gran Rifa Sinuano Noche',
            prizeDescription: sorteo?.prizeDescription || 'Moto Yamaha NMAX 0km',
            targetDate: sorteo?.targetDate ? sorteo.targetDate.toISOString() : '2026-12-31T22:30:00Z',
            lotteryName: sorteo?.lotteryName || 'Lotería Sinuano Noche',
            nequiNumber: sorteo?.nequiNumber || '300 123 4567',
          }}
        />
      </main>

      {/* Pie de página */}
      <footer className="text-center py-6 text-xs text-slate-500 border-t border-slate-900 print:hidden">
        Plataforma Automatizada de Rifas • Sinuano Noche 2026
      </footer>
    </div>
  );
}