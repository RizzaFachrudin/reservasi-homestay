import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  ArrowRight,
  Clock,
  UserCheck,
  LogOut,
  Wallet,
  DoorOpen,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import {
  reportService,
  AdminDashboardResponse,
} from '../../services/report.service';

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);

const formatDateID = (dateStr: string): string => {
  if (!dateStr) return '-';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const statusBadgeStyle = (status: string) => {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-800';
    case 'Confirmed':
      return 'bg-emerald-100 text-emerald-800';
    case 'Checked-in':
      return 'bg-blue-100 text-blue-800';
    case 'Completed':
      return 'bg-stone-200 text-stone-800';
    default:
      return 'bg-stone-100 text-stone-700';
  }
};

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [todayTab, setTodayTab] = useState<'checkin' | 'checkout'>('checkin');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await reportService.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message || 'Gagal memuat statistik dashboard admin.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const rooms = stats?.rooms;
  const reservations = stats?.reservations;
  const revenue = stats?.revenue;

  const todayRows =
    todayTab === 'checkin'
      ? stats?.arrivingTodayList || []
      : stats?.checkingOutTodayList || [];

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Ringkasan operasional harian, okupansi unit kamar, dan pendapatan homestay"
    >
      {/* Welcome & Date Banner */}
      <div className="bg-gradient-to-r from-sage/25 via-cream to-wood/15 rounded-3xl p-6 sm:p-8 border border-sage/25 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-sage-dark bg-white/80 border border-sage/20 px-3 py-1 rounded-full mb-2">
            <CalendarDays size={13} />
            <span>
              Operasional Hari Ini (WIB):{' '}
              {stats?.todayWib ? formatDateID(stats.todayWib) : '...'}
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-wood">
            Selamat Datang di Admin Panel Homestay Kita
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm max-w-2xl leading-relaxed mt-1">
            Check-in mulai pukul <strong>13:00 WIB</strong> • Check-out pukul{' '}
            <strong>11:00–12:00 WIB</strong>. Pantau tingkat okupansi unit, kedatangan
            tamu, dan pemasukan bulan{' '}
            <strong>{stats?.currentMonth.label || 'berjalan'}</strong> secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 text-xs font-semibold px-4 py-2.5 rounded-2xl transition shadow-sm"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Segarkan</span>
          </button>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-1.5 bg-wood hover:bg-sage-dark text-white text-xs font-semibold px-4 py-2.5 rounded-2xl transition shadow-sm"
          >
            <TrendingUp size={15} /> Laporan Bulanan
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={fetchDashboard}
            className="font-semibold underline hover:text-red-900"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Primary KPI Grid (5 Cards - SF-11 + Occupancy) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        {/* Card 1: Tingkat Okupansi Unit Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
              Okupansi Unit Hari Ini
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <DoorOpen size={18} />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold text-stone-900">
              {loading
                ? '...'
                : `${rooms?.occupiedUnitsNow ?? 0} / ${rooms?.activeUnits ?? 0}`}
              <span className="text-xs font-medium text-stone-500 ml-1">Unit</span>
            </p>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              {loading ? '...' : `${rooms?.occupancyRateNow ?? 0}%`}
            </span>
          </div>
          {/* Occupancy Progress Bar */}
          <div className="w-full bg-stone-100 h-2 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${rooms?.occupancyRateNow ?? 0}%` }}
            />
          </div>
          <p className="text-[11px] text-stone-500 mt-2">
            {loading
              ? 'Menghitung...'
              : `${rooms?.bookedTonightUnits ?? 0} dipesan malam ini • ${
                  rooms?.availableUnitsToday ?? 0
                } kosong`}
          </p>
        </div>

        {/* Card 2: Check-in Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-emerald-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Check-in Hari Ini
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-stone-900">
            {loading ? '...' : `${reservations?.checkInTodayCount ?? 0} Reservasi`}
          </p>
          <p className="text-xs font-medium text-emerald-700 mt-1">
            {loading
              ? '...'
              : `${reservations?.checkInTodayUnits ?? 0} Unit Kamar • ${
                  reservations?.checkInRemainingCount ?? 0
                } belum tiba`}
          </p>
          <Link
            to="/admin/checkin"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline mt-2"
          >
            Buka Meja Check-in <ArrowRight size={12} />
          </Link>
        </div>

        {/* Card 3: Check-out Hari Ini */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
              Check-out Hari Ini
            </span>
            <div className="w-9 h-9 rounded-xl bg-sage/15 text-sage-dark flex items-center justify-center">
              <LogOut size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-stone-900">
            {loading ? '...' : `${reservations?.checkOutTodayCount ?? 0} Reservasi`}
          </p>
          <p className="text-xs text-stone-600 mt-1">
            {loading
              ? '...'
              : `${reservations?.checkOutTodayUnits ?? 0} Unit Kamar • ${
                  reservations?.checkOutRemainingCount ?? 0
                } masih menginap`}
          </p>
          <Link
            to="/admin/checkin"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-dark hover:underline mt-2"
          >
            Proses Check-out <ArrowRight size={12} />
          </Link>
        </div>

        {/* Card 4: Reservasi Pending */}
        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Menunggu Bayar (Pending)
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock size={18} />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-800">
            {loading ? '...' : `${reservations?.pendingCount ?? 0} Pesanan`}
          </p>
          <p className="text-xs text-amber-700/90 mt-1">
            {loading
              ? '...'
              : `Menahan ${reservations?.pendingUnits ?? 0} unit sementara`}
          </p>
          <Link
            to="/admin/reservations"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline mt-2"
          >
            Pantau Reservasi <ArrowRight size={12} />
          </Link>
        </div>

        {/* Card 5: Pendapatan Bulan Berjalan */}
        <div className="bg-gradient-to-br from-wood to-sage-dark text-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/85">
              Pendapatan {stats?.currentMonth.label || 'Bulan Ini'}
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Wallet size={18} />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold truncate">
            {loading ? '...' : formatRupiah(revenue?.monthlyTotal ?? 0)}
          </p>
          <p className="text-xs text-white/85 mt-1">
            {loading
              ? '...'
              : `${revenue?.monthlyTransactions ?? 0} transaksi lunas (${
                  revenue?.monthlyUnitsBooked ?? 0
                } unit)`}
          </p>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-cream hover:underline mt-2"
          >
            Lihat Rincian Laporan <ArrowRight size={12} />
          </Link>
        </div>
      </div>

      {/* Middle Section: Room Occupancy Breakdown + Today's Operational Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Per-Room-Type Occupancy Today (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <BedDouble size={18} className="text-sage-dark" />
                Okupansi per Tipe Kamar
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Total {rooms?.totalUnits ?? 0} unit ({rooms?.activeUnits ?? 0} aktif,{' '}
                {rooms?.maintenanceUnits ?? 0} perbaikan)
              </p>
            </div>
            <Link
              to="/admin/rooms"
              className="text-xs font-semibold text-sage-dark hover:text-wood flex items-center gap-1 transition"
            >
              Kelola Unit <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-stone-400 py-8 text-center">
              Memuat status okupansi unit...
            </p>
          ) : !stats || stats.roomOccupancy.length === 0 ? (
            <p className="text-xs text-stone-400 py-8 text-center">
              Belum ada tipe kamar terdaftar.
            </p>
          ) : (
            <div className="space-y-4 flex-1">
              {stats.roomOccupancy.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-stone-900">
                      {r.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        r.occupiedUnitsNow > 0
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {r.occupiedUnitsNow}/{r.activeUnits} Terisi ({r.occupancyPercent}%)
                    </span>
                  </div>

                  <div className="w-full bg-stone-200/80 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-sage-dark h-full rounded-full transition-all duration-300"
                      style={{ width: `${r.occupancyPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-[11px] text-stone-600 gap-2 pt-0.5">
                    <span>
                      Kosong hari ini: <strong className="text-emerald-700">{r.availableUnitsToday} unit</strong>
                    </span>
                    <span>
                      Malam ini terpakai: <strong className="text-stone-800">{r.bookedTonightUnits} unit</strong>
                    </span>
                    {r.maintenanceUnits > 0 && (
                      <span className="text-amber-700 font-semibold">
                        Perbaikan: {r.maintenanceUnits} unit
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Check-in & Check-out Schedule (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTodayTab('checkin')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  todayTab === 'checkin'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <UserCheck size={14} />
                <span>Jadwal Check-in Hari Ini</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    todayTab === 'checkin'
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-stone-700'
                  }`}
                >
                  {reservations?.checkInTodayCount ?? 0}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTodayTab('checkout')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  todayTab === 'checkout'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <LogOut size={14} />
                <span>Jadwal Check-out Hari Ini</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    todayTab === 'checkout'
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-stone-700'
                  }`}
                >
                  {reservations?.checkOutTodayCount ?? 0}
                </span>
              </button>
            </div>

            <Link
              to="/admin/checkin"
              className="text-xs font-semibold text-sage-dark hover:text-wood flex items-center gap-1 transition"
            >
              Kelola Check-in <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-stone-400 py-8 text-center">
              Memuat jadwal operasional hari ini...
            </p>
          ) : todayRows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-stone-500">
              <CalendarDays size={32} className="text-stone-300 mb-2" />
              <p className="text-xs font-semibold text-stone-700">
                {todayTab === 'checkin'
                  ? 'Tidak ada jadwal Check-in tamu untuk hari ini.'
                  : 'Tidak ada jadwal Check-out tamu untuk hari ini.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {todayRows.map((row) => (
                <div
                  key={row.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-stone-900">
                        {row.bookingCode}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadgeStyle(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-stone-800 mt-0.5">
                      {row.guestName} •{' '}
                      <span className="text-wood">{row.roomName}</span> ({row.roomCount}{' '}
                      kamar)
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {row.unitNumbers.map((uNum) => (
                        <span
                          key={uNum}
                          className="text-[10px] font-mono font-bold bg-cream text-wood border border-stone-200 px-1.5 py-0.5 rounded"
                        >
                          Unit {uNum}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to={`/admin/checkin?code=${encodeURIComponent(row.bookingCode)}`}
                    className="inline-flex items-center justify-center gap-1 bg-stone-100 hover:bg-sage-dark hover:text-white text-stone-700 text-xs font-semibold px-3 py-2 rounded-xl transition shrink-0 self-start sm:self-center"
                  >
                    Buka Tiket <ArrowRight size={13} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Recent Active Reservations */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-stone-900">
              5 Reservasi Terbaru
            </h3>
            <p className="text-xs text-stone-500">
              Pesanan aktif dan selesai terbaru (pesanan batal tampil di tab Riwayat Batal)
            </p>
          </div>
          <Link
            to="/admin/reservations"
            className="text-xs font-semibold text-sage-dark hover:text-wood flex items-center gap-1 transition"
          >
            Semua Reservasi <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-stone-400 py-6 text-center">
            Memuat reservasi terbaru...
          </p>
        ) : !stats || stats.recentReservations.length === 0 ? (
          <p className="text-xs text-stone-400 py-6 text-center">
            Belum ada reservasi aktif tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Tamu</th>
                  <th className="py-3 px-4">Kamar & Unit</th>
                  <th className="py-3 px-4">Jadwal Menginap</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recentReservations.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-stone-900 whitespace-nowrap">
                      {r.bookingCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-800">
                      {r.guestName}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-wood">{r.roomName}</span>{' '}
                      <span className="text-xs text-stone-500">({r.roomCount}x)</span>
                      {r.unitNumbers.length > 0 && (
                        <span className="block text-[11px] font-mono text-stone-500">
                          Unit: {r.unitNumbers.join(', ')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs text-stone-600">
                      {formatDateID(r.checkInDate)} → {formatDateID(r.checkOutDate)}
                    </td>
                    <td className="py-3 px-4 font-bold text-stone-900 whitespace-nowrap">
                      {formatRupiah(r.totalPrice)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusBadgeStyle(
                          r.status
                        )}`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
