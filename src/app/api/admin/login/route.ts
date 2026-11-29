import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { pin } = await req.json();
    const config = await prisma.sorteoConfig.findUnique({ where: { id: 'default' } });

    if (config?.adminPin === pin) {
      return NextResponse.json({ success: true, authorized: true });
    } else {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Error en autenticación' }, { status: 500 });
  }
}