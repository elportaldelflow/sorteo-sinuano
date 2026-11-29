import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, pin } = body;

    const config = await prisma.sorteoConfig.findUnique({ where: { id: 'default' } });
    if (!pin || pin !== config?.adminPin) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!['APROBADO', 'RECHAZADO', 'PENDIENTE'].includes(status)) {
      return NextResponse.json({ error: 'Estado no válido' }, { status: 400 });
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        include: { numeros: true },
      });

      if (!order) {
        throw new Error('Orden no encontrada');
      }

      if (status === 'APROBADO') {
        // Marcar números como VENDIDO
        await tx.numero.updateMany({
          where: { orderId: id },
          data: { status: 'VENDIDO', reservedUntil: null },
        });
      } else if (status === 'RECHAZADO') {
        // Liberar números de vuelta a DISPONIBLE
        await tx.numero.updateMany({
          where: { orderId: id },
          data: { status: 'DISPONIBLE', reservedUntil: null, orderId: null },
        });
      }

      return await tx.order.update({
        where: { id },
        data: { status },
        include: { numeros: true },
      });
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error('Error al actualizar orden:', error);
    return NextResponse.json({ error: error.message || 'Error al actualizar orden' }, { status: 500 });
  }
}