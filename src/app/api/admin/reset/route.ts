import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { pin } = await req.json();

    const config = await prisma.sorteoConfig.findUnique({ where: { id: 'default' } });
    if (!pin || pin !== config?.adminPin) {
      return NextResponse.json({ error: 'No autorizado. PIN incorrecto' }, { status: 401 });
    }

    // 1. Liberar todos los números para el nuevo sorteo
    await prisma.numero.updateMany({
      data: {
        status: 'DISPONIBLE',
        reservedUntil: null,
        orderId: null,
      },
    });

    // 2. Limpiar el número ganador anterior
    await prisma.sorteoConfig.update({
      where: { id: 'default' },
      data: {
        winningNumber: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Todos los números han sido liberados y están disponibles para la nueva rifa.',
    });
  } catch (error) {
    console.error('Error al reiniciar sorteo:', error);
    return NextResponse.json({ error: 'Error al reiniciar sorteo' }, { status: 500 });
  }
}