import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { winningNumber, pin } = await req.json();

    const config = await prisma.sorteoConfig.findUnique({ where: { id: 'default' } });
    if (!pin || pin !== config?.adminPin) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Actualizar configuración con el número ganador de Sinuano Noche
    await prisma.sorteoConfig.update({
      where: { id: 'default' },
      data: { winningNumber: winningNumber?.trim() || null },
    });

    if (!winningNumber) {
      return NextResponse.json({ success: true, ganador: null });
    }

    // Buscar si alguien compró ese número
    const numeroRecord = await prisma.numero.findUnique({
      where: { numero: winningNumber.trim() },
      include: { order: true },
    });

    let ganador = null;
    if (numeroRecord?.order) {
      ganador = {
        numero: winningNumber,
        nombre: numeroRecord.order.buyerName,
        telefono: numeroRecord.order.buyerPhone,
        email: numeroRecord.order.buyerEmail,
        codigoBoleto: numeroRecord.order.code,
        estadoOrden: numeroRecord.order.status,
      };
    }

    return NextResponse.json({
      success: true,
      winningNumber,
      ganador,
    });
  } catch (error) {
    console.error('Error al fijar ganador:', error);
    return NextResponse.json({ error: 'Error al guardar número ganador' }, { status: 500 });
  }
}