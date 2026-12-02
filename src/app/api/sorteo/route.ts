import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Liberar automáticamente reservas vencidas (más de 15 min sin confirmar)
    const now = new Date();
    await prisma.numero.updateMany({
      where: {
        status: 'RESERVADO',
        reservedUntil: {
          lt: now,
        },
        order: {
          status: 'PENDIENTE',
          paymentProofUrl: null, // Si ya subió comprobante, no se expira automáticamente
        },
      },
      data: {
        status: 'DISPONIBLE',
        reservedUntil: null,
        orderId: null,
      },
    });

    // 2. Obtener configuración del sorteo
    let config = await prisma.sorteoConfig.findUnique({
      where: { id: 'default' },
    });

    if (!config) {
      config = await prisma.sorteoConfig.create({
        data: {
          id: 'default',
          title: 'DINAMICA REGALO DE NAVIDAD',
          description: 'Gana una espectacular Moto Yamaha NMAX 0km o $15,000,000 COP en Efectivo con los números oficiales de la Lotería Sinuano Noche.',
          pricePerNumber: 25000,
          targetDate: new Date('2026-12-31T22:30:00.000Z'),
          lotteryName: 'Lotería Sinuano Noche',
          nequiNumber: '300 123 4567',
          nequiName: 'Organizador Sorteos',
          prizeDescription: 'Moto Yamaha NMAX 0km o $15.000.000 COP en Efectivo',
          totalNumbers: 1000,
          adminPin: '1234',
        },
      });
    }

    // 3. Obtener números
    const numeros = await prisma.numero.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        numero: true,
        status: true,
        orderId: true,
      },
    });

    // 4. Conteo de estadísticas
    const total = numeros.length;
    const disponibles = numeros.filter((n) => n.status === 'DISPONIBLE').length;
    const reservados = numeros.filter((n) => n.status === 'RESERVADO').length;
    const vendidos = numeros.filter((n) => n.status === 'VENDIDO').length;

    // 5. Ganador si existe
    let ganadorInfo = null;
    if (config?.winningNumber) {
      const numGanador = await prisma.numero.findUnique({
        where: { numero: config.winningNumber },
        include: { order: true },
      });
      if (numGanador?.order) {
        ganadorInfo = {
          numero: config.winningNumber,
          nombre: numGanador.order.buyerName,
          telefono: numGanador.order.buyerPhone,
          codigoBoleto: numGanador.order.code,
        };
      } else {
        ganadorInfo = {
          numero: config.winningNumber,
          nombre: 'Número no vendido o no asignado',
          telefono: '',
          codigoBoleto: '',
        };
      }
    }

    return NextResponse.json({
      config: {
        ...config,
        title: 'DINAMICA REGALO DE NAVIDAD',
      },
      stats: {
        total,
        disponibles,
        reservados,
        vendidos,
        porcentajeVendido: total > 0 ? Math.round((vendidos / total) * 100) : 0,
      },
      numeros,
      ganadorInfo,
    });
  } catch (error) {
    console.error('Error al obtener sorteo:', error);
    return NextResponse.json(
      { error: 'Error al consultar datos del sorteo' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      adminPin,
      title,
      description,
      pricePerNumber,
      lotteryName,
      targetDate,
      nequiNumber,
      nequiName,
      prizeDescription,
      newPin,
    } = body;

    const currentConfig = await prisma.sorteoConfig.findUnique({
      where: { id: 'default' },
    });

    if (!currentConfig || currentConfig.adminPin !== adminPin) {
      return NextResponse.json({ error: 'PIN de administrador no válido' }, { status: 403 });
    }

    const updated = await prisma.sorteoConfig.update({
      where: { id: 'default' },
      data: {
        title: title !== undefined ? title : currentConfig.title,
        description: description !== undefined ? description : currentConfig.description,
        pricePerNumber: pricePerNumber !== undefined ? parseFloat(pricePerNumber) : currentConfig.pricePerNumber,
        lotteryName: lotteryName !== undefined ? lotteryName : currentConfig.lotteryName,
        targetDate: targetDate ? new Date(targetDate) : currentConfig.targetDate,
        nequiNumber: nequiNumber !== undefined ? nequiNumber : currentConfig.nequiNumber,
        nequiName: nequiName !== undefined ? nequiName : currentConfig.nequiName,
        prizeDescription: prizeDescription !== undefined ? prizeDescription : currentConfig.prizeDescription,
        adminPin: newPin ? String(newPin).trim() : currentConfig.adminPin,
      },
    });

    return NextResponse.json({ success: true, config: updated });
  } catch (error) {
    console.error('Error actualizando config:', error);
    return NextResponse.json({ error: 'Error al actualizar configuración' }, { status: 500 });
  }
}