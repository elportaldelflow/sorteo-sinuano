import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';


export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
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
      return NextResponse.json({ error: 'Boleto u orden no encontrada' }, { status: 404 });
    }

    const config = await prisma.sorteoConfig.findUnique({
      where: { id: 'default' },
    });

    return NextResponse.json({
      order: {
        id: order.id,
        code: order.code,
        buyerName: order.buyerName,
        buyerPhone: order.buyerPhone,
        buyerEmail: order.buyerEmail,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentReference: order.paymentReference,
        paymentProofUrl: order.paymentProofUrl,
        createdAt: order.createdAt,
        numeros: order.numeros.map((n) => n.numero),
      },
      sorteo: config,
    });
  } catch (error) {
    console.error('Error al buscar boleto:', error);
    return NextResponse.json({ error: 'Error al consultar boleto' }, { status: 500 });
  }
}