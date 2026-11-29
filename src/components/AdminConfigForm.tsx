'use client';

import React, { useState } from 'react';
import { Save, Gift, Calendar, Phone, Lock, CheckCircle2, AlertCircle, DollarSign } from 'lucide-react';

interface AdminConfigFormProps {
  config: any;
  pin: string;
  onSaved: (newPin?: string) => void;
}

export function AdminConfigForm({ config, pin, onSaved }: AdminConfigFormProps) {
  const [editTitle, setEditTitle] = useState(config?.title || '');
  const [editPrize, setEditPrize] = useState(config?.prizeDescription || '');
  const [editDescription, setEditDescription] = useState(config?.description || '');
  const [editPrice, setEditPrice] = useState(String(config?.pricePerNumber || 25000));
  const [editLottery, setEditLottery] = useState(config?.lotteryName || '');
  const [editDate, setEditDate] = useState(() => {
    if (config?.targetDate) {
      return new Date(config.targetDate).toISOString().slice(0, 16);
    }
    return '2026-12-31T22:30';
  });
  const [editNequiPhone, setEditNequiPhone] = useState(config?.nequiNumber || '');
  const [editNequiName, setEditNequiName] = useState(config?.nequiName || '');
  const [editNewPin, setEditNewPin] = useState('');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/sorteo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPin: pin,
          title: editTitle,
          prizeDescription: editPrize,
          description: editDescription,
          pricePerNumber: parseFloat(editPrice),
          lotteryName: editLottery,
          targetDate: editDate ? new Date(editDate).toISOString() : undefined,
          nequiNumber: editNequiPhone,
          nequiName: editNequiName,
          newPin: editNewPin.trim() ? editNewPin.trim() : undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg('¡Configuración del sorteo guardada exitosamente! Los cambios ya son visibles en la página web.');
        onSaved(editNewPin.trim() || undefined);
        setEditNewPin('');
      } else {
        setErrorMsg(data.error || 'No se pudo guardar la configuración.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al comunicarse con el servidor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
      <div>
        <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
          Personalización en Vivo
        </span>
        <h3 className="text-2xl font-black text-white mt-1">
          ¿Qué y Cómo estás sorteando?
        </h3>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          Modifica el premio mayor, valor por boleto, la lotería oficial y los datos de cobro de Nequi.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Qué se sortea */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 text-purple-400 uppercase tracking-wider">
            <Gift className="w-4 h-4" /> 1. ¿Qué estás sorteando? (El Premio)
          </h4>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Título del Sorteo *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Gran Rifa Fin de Año - Sinuano Noche"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Premio Mayor en Grande *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Moto Yamaha NMAX 0km o $15'000.000 COP"
                value={editPrize}
                onChange={(e) => setEditPrize(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-yellow-300 font-bold text-xs sm:text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Descripción y Reglas Detalladas
            </label>
            <textarea
              rows={3}
              placeholder="Detalles sobre entrega, modelo del premio, condiciones..."
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* 2. Cómo y cuándo se sortea */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 text-indigo-400 uppercase tracking-wider">
            <Calendar className="w-4 h-4" /> 2. ¿Cómo y Cuándo se sortea? (Mecánica)
          </h4>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Lotería Oficial de Referencia *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Lotería Sinuano Noche"
                value={editLottery}
                onChange={(e) => setEditLottery(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Fecha y Hora del Sorteo *
              </label>
              <input
                type="datetime-local"
                required
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Precio de cada Número (COP) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="1000"
                  step="500"
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-emerald-400 font-bold text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Datos de Cobro Nequi */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 text-emerald-400 uppercase tracking-wider">
            <Phone className="w-4 h-4" /> 3. Datos de Cobro Nequi
          </h4>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Número Celular de Nequi *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: 300 123 4567"
                value={editNequiPhone}
                onChange={(e) => setEditNequiPhone(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm font-mono font-bold focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Nombre del Titular de Nequi *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Tu Nombre / Rifa Oficial"
                value={editNequiName}
                onChange={(e) => setEditNequiName(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        {/* 4. Seguridad */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h4 className="text-sm font-black text-white flex items-center gap-2 text-slate-300 uppercase tracking-wider">
            <Lock className="w-4 h-4" /> 4. Seguridad
          </h4>

          <div className="max-w-xs">
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Cambiar PIN de Administrador (Opcional)
            </label>
            <input
              type="password"
              placeholder="Nuevo PIN (ej: 5678)"
              value={editNewPin}
              onChange={(e) => setEditNewPin(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs sm:text-sm font-mono focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black rounded-2xl text-sm flex items-center gap-2 shadow-xl shadow-purple-600/30 transition-all active:scale-95 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Guardando cambios...' : 'Guardar y Publicar en la Web'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}