const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Iniciando Seed ---');
  
  // 1. Configuracion por defecto
  const config = await prisma.sorteoConfig.upsert({
    where: { id: 'default' },
    update: {
      title: 'DINAMICA REGALO DE NAVIDAD'
    },
    create: {
      id: 'default',
      title: 'DINAMICA REGALO DE NAVIDAD',
      description: 'Gana una espectacular Moto Yamaha NMAX 0km o $15,000,000 COP en Efectivo con los números oficiales de la Lotería Sinuano Noche.',
      pricePerNumber: 25000,
      targetDate: new Date('2026-12-31T22:30:00.000Z'),
      lotteryName: 'Lotería Sinuano Noche',
      nequiNumber: '300 123 4567',
      nequiName: 'Tu Nombre / Rifa Oficial',
      prizeDescription: 'Moto Yamaha NMAX 0km o $15.000.000 COP en Efectivo',
      totalNumbers: 1000,
      adminPin: '1234'
    }
  });
  console.log('Configuracion inicializada:', config.title);

  // 2. Generar 1000 numeros: 0000 a 0999 y el 1000
  const count = await prisma.numero.count();
  if (count === 0) {
    console.log('Generando numeros...');
    const numeros = [];
    for (let i = 0; i <= 999; i++) {
      numeros.push({
        numero: String(i).padStart(4, '0'),
        status: 'DISPONIBLE'
      });
    }
    numeros.push({
      numero: '1000',
      status: 'DISPONIBLE'
    });

    await prisma.numero.createMany({
      data: numeros
    });
    console.log(`Se han creado ${numeros.length} numeros en la base de datos.`);
  } else {
    console.log(`Ya existen ${count} numeros en la base de datos.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });