'use client';

import React, { useState, useEffect } from 'react';
import {
  Lock,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Download,
  Trophy,
  RefreshCw,
  Eye,
  Settings,
  AlertCircle,
  ExternalLink,
  Phone,
  DollarSign,
  Ticket,
  Users,
} from 'lucide-react';
import { formatCOP } from '@/lib/utils';

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');

  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);

  // Filtros
  const [filterStatus, setFilterStatus] = useState<string>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');

  // Ganador
  const [winningInput, setWinningInput] = useState('');
  const [winnerResult, setWinnerResult] = useState<any>(null);
  const [savingWinner, setSavingWinner] = useState(false);

  // Modal para ver comprobante en grande
  const [selectedProof, setSelectedProof] = useState<string | null>(null);

  // Cargar datos
  const loadData = async (currentPin: string) => {
    setLoading(true);
    try {
      // 1. Obtener datos del sorteo
      const sorteoRes = await fetch('/api/sorteo');
      const sorteoData = await sorteoRes.json();
      setConfig(sorteoData.config);
      setStats(sorteoData.stats);
      if (sorteoData.config?.winningNumber) {
        setWinningInput(sorteoData.config.winningNumber);
      }
      if (sorteoData.ganadorInfo) {
        setWinnerResult(sorteoData.ganadorInfo);
      }

      // 2. Obtener órdenes
      const ordersRes = await fetch(`/api/admin/orders?pin=${currentPin}`);
      const ordersData = await ordersRes.json();
      if (ordersRes.ok) {
        setOrders(ordersData.orders || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (res.ok && data.authorized) {
        setIsAuthorized(true);
        sessionStorage.setItem('admin_pin', pin);
        loadData(pin);
      } else {
        setAuthError(data.error || 'PIN incorrecto');
      }
    } catch (err) {
      setAuthError('Error de conexión');
    }
  };

  useEffect(() => {
    const savedPin = sessionStorage.getItem('admin_pin');
    if (savedPin) {
      setPin(savedPin);
      setIsAuthorized(true);
      loadData(savedPin);
    }
  }, []);

  // Actualizar estado de orden (Aprobar / Rechazar)
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, pin }),
      });
      if (res.ok) {
        loadData(pin);
      }
    } catch (err) {
      console.error('Error al actualizar orden:', err);
    }
  };

  // Guardar ganador oficial
  const handleSaveWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWinner(true);
    try {
      const res = await fetch('/api/admin/ganador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winningNumber: winningInput, pin }),
      });
      const data = await res.json();
      if (res.ok) {
        setWinnerResult(data.ganador);
        loadData(pin);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingWinner(false);
    }
  };

  // Exportar a CSV
  const handleExportCSV = () => {
    if (orders.length === 0) return;

    const headers = ['Codigo', 'Comprador', 'Telefono', 'Email', 'Numeros', 'Total_COP', 'Estado', 'Fecha'];
    const rows = orders.map((o) => [
      o.code,
      `"${o.buyerName.replace(/"/g, '""')}"`,
      `"${o.buyerPhone}"`,
      `"${o.buyerEmail || ''}"`,
      `"${o.numeros.map((n: any) => n.numero).join(', ')}"`,
      o.totalAmount,
      o.status,
      new Date(o.createdAt).toLocaleString('es-CO'),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sorteo_sinuano_compradores_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtrado de órdenes
  const filteredOrders = orders.filter((o) => {
    if (filterStatus !== 'TODOS' && o.status !== filterStatus) return false;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const hasNumber = o.numeros.some((n: any) => n.numero.includes(term));
      const hasName = o.buyerName.toLowerCase().includes(term);
      const hasPhone = o.buyerPhone.includes(term);
      const hasCode = o.code.toLowerCase().includes(term);
      return hasNumber || hasName || hasPhone || hasCode;
    }
    return true;
  });

  // Pantalla de Login si no está autorizado
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <h2 className="text-2xl font-black text-white">Panel de Administración</h2>
            <p className="text-slate-400 text-xs mt-1">
              Ingresa tu PIN de seguridad para gestionar los números y pedidos de Nequi.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <div>
              <input
                type="password"
                placeholder="PIN de acceso (ej: 1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full text-center tracking-widest text-lg font-mono bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-purple-600/30"
            >
              Ingresar al Panel
            </button>
          </form>

          <div className="text-[11px] text-slate-500">
            PIN por defecto: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">1234</code>
          </div>
        </div>
      </div>
    );
  }

  // Métricas calculadas
  const totalRecaudado = orders
    .filter((o) => o.status === 'APROBADO')
    .reduce((acc, curr) => acc + curr.totalAmount, 0);

  const pendientesCount = orders.filter((o) => o.status === 'PENDIENTE').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 space-y-8">
      {/* Barra Superior */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
            Sorteo Sinuano Noche 2026
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Panel de Control y Ventas Nequi
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadData(pin)}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Refrescar datos"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refrescar</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
          >
            <Download className="w-4 h-4" />
            <span>Descargar CSV</span>
          </button>

          <a
            href="/"
            target="_blank"
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-purple-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <span>Ver Web</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Tarjetas de Métricas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Total Recaudado</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {formatCOP(totalRecaudado)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Solo pagos aprobados</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Boletos Vendidos</span>
              <Ticket className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-white">
              {stats?.vendidos || 0} <span className="text-sm font-normal text-slate-400">/ {stats?.total || 1000}</span>
            </div>
            <div className="text-[11px] text-purple-400 mt-1">
              {stats?.porcentajeVendido || 0}% de la meta
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Por Aprobar (Nequi)</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400">
              {pendientesCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Requieren verificar comprobante</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
              <span>Disponibles</span>
              <Users className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-black text-slate-200">
              {stats?.disponibles || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Listos para vender</div>
          </div>
        </div>

        {/* Módulo Oficial: Resultado Sinuano Noche 31 Dic */}
        <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border-2 border-purple-500/40 rounded-3xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-400 uppercase tracking-wider">
                <Trophy className="w-4 h-4" />
                <span>Resultado Oficial Sinuano Noche (31 de Diciembre)</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Registrar Número Ganador de la Lotería
              </h3>
              <p className="text-slate-400 text-xs max-w-xl">
                Al finalizar el sorteo de Sinuano Noche, digita las cifras ganadoras. El sistema detectará automáticamente quién compró ese número.
              </p>
            </div>

            <form onSubmit={handleSaveWinner} className="flex items-center gap-3 w-full md:w-auto">
              <input
                type="text"
                maxLength={4}
                placeholder="Ej: 0542"
                value={winningInput}
                onChange={(e) => setWinningInput(e.target.value)}
                className="w-32 bg-slate-800 border-2 border-purple-500/60 rounded-xl px-3 py-2 text-center text-xl font-mono font-black text-yellow-400 focus:outline-none"
              />

              <button
                type="submit"
                disabled={savingWinner}
                className="px-5 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-xl text-xs transition-all shadow-lg shadow-yellow-500/20 whitespace-nowrap"
              >
                {savingWinner ? 'Verificando...' : 'Asignar Ganador'}
              </button>
            </form>
          </div>

          {winnerResult && (
            <div className="mt-5 p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-950 font-black flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs text-yellow-400 font-bold uppercase">
                    Ganador del Sorteo:
                  </div>
                  <div className="text-lg font-black text-white">
                    {winnerResult.nombre} (Número {winnerResult.numero})
                  </div>
                  <div className="text-xs text-slate-300">
                    Boleto: {winnerResult.codigoBoleto} • Teléfono: {winnerResult.telefono}
                  </div>
                </div>
              </div>

              {winnerResult.telefono && (
                <a
                  href={`https://wa.me/57${winnerResult.telefono.replace(/\D/g, '')}?text=¡Felicitaciones! Eres el ganador oficial de la Gran Rifa Sinuano Noche con el número ${winnerResult.numero}.`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/30"
                >
                  <Phone className="w-4 h-4" />
                  <span>Contactar Ganador por WhatsApp</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Tabla de Órdenes y Validaciones */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-white">Gestión de Órdenes y Pagos Nequi</h3>
              <p className="text-slate-400 text-xs">
                Revisa los comprobantes y valida o rechaza pedidos con 1 solo clic.
              </p>
            </div>

            {/* Filtros de estado */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar nombre, celular o número..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                {['TODOS', 'PENDIENTE', 'APROBADO', 'RECHAZADO'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      filterStatus === st ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'TODOS' ? 'Todos' : st === 'PENDIENTE' ? 'Pendientes' : st === 'APROBADO' ? 'Aprobados' : 'Rechazados'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tabla Responsive */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Comprador</th>
                  <th className="py-3 px-4">Números</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Comprobante Nequi</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-400">
                      <a href={`/boleto/${o.code}`} target="_blank" className="hover:underline flex items-center gap-1">
                        <span>{o.code}</span>
                        <ExternalLink className="w-3 h-3 text-slate-500" />
                      </a>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{o.buyerName}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <span>{o.buyerPhone}</span>
                        <a
                          href={`https://wa.me/57${o.buyerPhone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-400 hover:underline"
                        >
                          (WhatsApp)
                        </a>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {o.numeros.map((n: any) => (
                          <span
                            key={n.numero}
                            className="bg-slate-800 border border-slate-700 text-slate-200 px-1.5 py-0.5 rounded text-[11px] font-bold"
                          >
                            {n.numero}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      {formatCOP(o.totalAmount)}
                    </td>

                    <td className="py-3.5 px-4">
                      {o.paymentProofUrl ? (
                        <button
                          onClick={() => setSelectedProof(o.paymentProofUrl)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-purple-300 rounded-lg text-[11px] font-medium flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ver captura</span>
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Sin captura</span>
                      )}
                      {o.paymentReference && (
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Ref: {o.paymentReference}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {o.status === 'APROBADO' && (
                        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> Aprobado
                        </span>
                      )}
                      {o.status === 'PENDIENTE' && (
                        <span className="inline-flex items-center gap-1 text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          <Clock className="w-3 h-3" /> Pendiente
                        </span>
                      )}
                      {o.status === 'RECHAZADO' && (
                        <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          <XCircle className="w-3 h-3" /> Rechazado
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {o.status !== 'APROBADO' && (
                          <button
                            onClick={() => handleUpdateStatus(o.id, 'APROBADO')}
                            className="p-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg transition-colors"
                            title="Aprobar pago"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}

                        {o.status !== 'RECHAZADO' && (
                          <button
                            onClick={() => handleUpdateStatus(o.id, 'RECHAZADO')}
                            className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg transition-colors"
                            title="Rechazar y liberar números"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredOrders.length === 0 && (
              <div className="text-center py-12 text-slate-500 text-xs">
                No se encontraron órdenes con los filtros seleccionados.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal para ver comprobante Nequi */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-4 relative text-center">
            <button
              onClick={() => setSelectedProof(null)}
              className="absolute right-4 top-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <XCircle className="w-5 h-5" />
            </button>
            <h4 className="text-white font-bold text-sm mb-3">Comprobante de Pago Nequi</h4>
            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 max-h-[70vh] overflow-y-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selectedProof} alt="Comprobante Nequi" className="w-full h-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}