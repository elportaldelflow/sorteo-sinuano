import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateTicketCode } from '@/lib/utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { buyerName, buyerPhone, buyerEmail, numeros, paymentReference, paymentProofUrl } = body;

    if (!buyerName || !buyerPhone || !numeros || !Array.isArray(numeros) || numeros.length === 0) {
      return NextResponse.json(
        { error: 'Debes proporcionar tu nombre, teléfono y seleccionar al menos un número' },
        { status: 400 }
      );
    }

    // 1. Obtener la configuración de precio
    const config = await prisma.sorteoConfig.findUnique({
      where: { id: 'default' },
    });
    const pricePerNumber = config?.pricePerNumber ?? 25000;
    const totalAmount = pricePerNumber * numeros.length;

    // 2. Verificar disponibilidad de los números
    const numerosEnDb = await prisma.numero.findMany({
      where: {
        numero: { in: numeros },
      },
    });

    if (numerosEnDb.length !== numeros.length) {
      return NextResponse.json(
        { error: 'Uno o más números seleccionados no existen en el sorteo' },
        { status: 400 }
      );
    }

    const noDisponibles = numerosEnDb.filter((n) => n.status === 'VENDIDO');
    if (noDisponibles.length > 0) {
      return NextResponse.json(
        {
          error: `Los siguientes números ya fueron vendidos: ${noDisponibles.map((n) => n.numero).join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Generar código único para el boleto
    let code = generateTicketCode();
    let exists = await prisma.order.findUnique({ where: { code } });
    while (exists) {
      code = generateTicketCode();
      exists = await prisma.order.findUnique({ where: { code } });
    }

    // 3. Crear la orden y apartar los números
    const reservedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos de reserva
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          code,
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.trim(),
          buyerEmail: buyerEmail ? buyerEmail.trim() : null,
          totalAmount,
          status: 'PENDIENTE',
          paymentReference: paymentReference?.trim() || null,
          paymentProofUrl: paymentProofUrl || null,
        },
      });

      // Actualizar los números a RESERVADO vinculados a la orden
      await tx.numero.updateMany({
        where: {
          numero: { in: numeros },
        },
        data: {
          status: 'RESERVADO',
          reservedUntil,
          orderId: newOrder.id,
        },
      });

      return newOrder;
    });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        code: order.code,
        buyerName: order.buyerName,
        buyerPhone: order.buyerPhone,
        totalAmount: order.totalAmount,
        status: order.status,
        numeros,
        paymentProofUrl: order.paymentProofUrl,
      },
    });
  } catch (error) {
    console.error('Error al crear orden:', error);
    return NextResponse.json({ error: 'Ocurrió un error al procesar tu compra' }, { status: 500 });
  }
}