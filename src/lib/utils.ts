export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'SN-';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function buildWhatsAppLink(params: {
  sellerPhone: string;
  buyerName: string;
  orderCode: string;
  numeros: string[];
  total: number;
  ticketUrl: string;
}): string {
  const cleanPhone = params.sellerPhone.replace(/\D/g, '');
  const phoneWithCountry = cleanPhone.startsWith('57') ? cleanPhone : `57${cleanPhone}`;
  
  const text = `¡Hola! Acabo de registrar mi compra para la Gran Rifa Sinuano Noche 🎰%0A%0A` +
    `👤 *Nombre:* ${encodeURIComponent(params.buyerName)}%0A` +
    `🔖 *Código de Orden:* ${params.orderCode}%0A` +
    `🎟️ *Números apartados:* ${params.numeros.join(', ')}%0A` +
    `💰 *Total a pagar:* ${formatCOP(params.total)} (vía Nequi)%0A%0A` +
    `Adjunto mi comprobante de Nequi. Puedes ver mi boleto digital aquí: ${encodeURIComponent(params.ticketUrl)}`;

  return `https://wa.me/${phoneWithCountry}?text=${text}`;
}