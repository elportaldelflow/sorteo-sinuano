'use client';

import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Upload,
  Phone,
  User,
  Mail,
  Send,
  AlertCircle,
  FileText,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { formatCOP, buildWhatsAppLink } from '@/lib/utils';

interface NequiCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedNumbers: string[];
  pricePerNumber: number;
  nequiNumber: string;
  nequiName: string;
  onOrderSuccess: (orderData: any) => void;
}

export function NequiCheckoutModal({
  isOpen,
  onClose,
  selectedNumbers,
  pricePerNumber,
  nequiNumber,
  nequiName,
  onOrderSuccess,
}: NequiCheckoutModalProps) {
  const [step, setStep] = useState<'FORM' | 'SUCCESS'>('FORM');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Campos del comprador
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [proofUrl, setProofUrl] = useState<string | null>(null);

  // Datos de la orden generada
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  if (!isOpen) return null;

  const totalAmount = selectedNumbers.length * pricePerNumber;

  const handleCopyNequi = () => {
    const cleanNumber = nequiNumber.replace(/\s+/g, '');
    navigator.clipboard.writeText(cleanNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al subir comprobante');

      setProofUrl(data.url);
    } catch (err: any) {
      setError(err.message || 'Error al cargar imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) {
      setError('Por favor escribe tu nombre y tu número de WhatsApp');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ordenes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          buyerPhone,
          buyerEmail,
          numeros: selectedNumbers,
          paymentReference,
          paymentProofUrl: proofUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo procesar la orden');
      }

      setCompletedOrder(data.order);
      setStep('SUCCESS');
      onOrderSuccess(data.order);
    } catch (err: any) {
      setError(err.message || 'Error en la solicitud');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl relative text-left p-6 sm:p-8">
        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'FORM' ? (
          <div>
            <div className="mb-6">
              <span className="bg-purple-500/10 text-purple-400 border border-purple-500/30 text-xs font-bold px-3 py-1 rounded-full uppercase">
                Paso Final • Pago con Nequi
              </span>
              <h3 className="text-2xl font-black text-white mt-2">
                Completa tu compra
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                Tus números quedarán apartados y se confirmarán al validar tu pago Nequi.
              </p>
            </div>

            {/* Resumen de números elegidos */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 mb-6">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Números seleccionados ({selectedNumbers.length}):</span>
                <span className="text-emerald-400 font-bold">{formatCOP(totalAmount)}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
                {selectedNumbers.map((num) => (
                  <span
                    key={num}
                    className="bg-purple-600/30 border border-purple-500/40 text-purple-200 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg"
                  >
                    {num}
                  </span>
                ))}
              </div>
            </div>

            {/* Tarjeta de Datos Nequi */}
            <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 border-2 border-indigo-500/50 rounded-2xl p-4 mb-6 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse"></span>
                  Datos para transferir en Nequi
                </span>
                <span className="text-xs text-slate-400">Colombia</span>
              </div>

              <div className="flex items-center justify-between bg-slate-950/60 border border-indigo-500/30 rounded-xl p-3">
                <div>
                  <div className="text-xs text-slate-400">Número de Celular Nequi:</div>
                  <div className="text-xl font-black text-white tracking-wide font-mono">
                    {nequiNumber}
                  </div>
                  <div className="text-xs text-indigo-300 mt-0.5 font-medium">Titular: {nequiName}</div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyNequi}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
                </button>
              </div>

              <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Valor exacto a enviar:</span>
                <strong className="text-emerald-400 text-sm font-mono">{formatCOP(totalAmount)}</strong>
              </div>
            </div>

            {/* Formulario del Comprador */}
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Ej: Carlos Gómez"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  WhatsApp / Celular (Para notificarte si ganas) *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 3101234567"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Correo Electrónico (Opcional)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Ej: carlos@gmail.com"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Referencia de Nequi o Número de Aprobación (Opcional)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Ej: M1234567"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Subir comprobante */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Adjuntar Comprobante de Nequi (Captura de pantalla)
                </label>
                <div className="border-2 border-dashed border-slate-700 hover:border-purple-500/60 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-800/40 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    disabled={uploadingImage}
                  />
                  {uploadingImage ? (
                    <div className="flex items-center justify-center gap-2 text-purple-400 text-xs py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Subiendo comprobante...</span>
                    </div>
                  ) : proofUrl ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-400 text-xs font-bold py-2">
                      <Check className="w-4 h-4" />
                      <span>¡Comprobante adjuntado con éxito!</span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                      <div className="text-xs text-slate-300 font-medium">
                        Toca aquí para subir la captura de Nequi
                      </div>
                      <div className="text-[10px] text-slate-500">JPG, PNG o WEBP</div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || uploadingImage}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-2xl text-base shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Apartando tus números...</span>
                  </>
                ) : (
                  <>
                    <span>Confirmar y Enviar Comprobante</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Pantalla de Éxito / Boleto Generado */
          <div className="text-center py-4 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400/80 flex items-center justify-center text-emerald-400 mx-auto">
              <Check className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-3 py-1 rounded-full uppercase">
                Boleto Generado • En Validación
              </span>
              <h3 className="text-3xl font-black text-white mt-3">
                ¡Gracias, {completedOrder?.buyerName}!
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-sm mx-auto">
                Tus números han sido apartados exitosamente. Tu código de boleto es:
              </p>
              <div className="text-2xl font-mono font-black text-purple-400 bg-slate-800/90 border border-purple-500/40 rounded-xl py-2 px-4 inline-block mt-3 tracking-wider">
                {completedOrder?.code}
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Números apartados:</span>
                <span className="text-white font-mono font-bold">
                  {completedOrder?.numeros?.join(', ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total a pagar:</span>
                <span className="text-emerald-400 font-bold font-mono">
                  {formatCOP(completedOrder?.totalAmount || totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estado:</span>
                <span className="text-amber-400 font-semibold">Pendiente de verificación Nequi</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href={buildWhatsAppLink({
                  sellerPhone: nequiNumber,
                  buyerName: completedOrder?.buyerName || buyerName,
                  orderCode: completedOrder?.code,
                  numeros: completedOrder?.numeros || selectedNumbers,
                  total: completedOrder?.totalAmount || totalAmount,
                  ticketUrl: typeof window !== 'undefined' ? `${window.location.origin}/boleto/${completedOrder?.code}` : '',
                })}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                <span>Enviar comprobante por WhatsApp</span>
                <Send className="w-4 h-4" />
              </a>

              <a
                href={`/boleto/${completedOrder?.code}`}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 border border-slate-700 transition-all"
              >
                <span>Ver Mi Boleto Digital con QR</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}