import React, { useEffect, useState, useCallback } from 'react';
import {
  FileBarChart,
  Printer,
  Download,
  Calendar,
  Wallet,
  BedDouble,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileSpreadsheet,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import {
  reportService,
  MonthlyReportResponse,
} from '../../services/report.service';

const MONTHS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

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
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const escapeCsvField = (value: string | number | null | undefined): string => {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const AdminReports: React.FC = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [report, setReport] = useState<MonthlyReportResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const currentYear = now.getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, idx) => currentYear - 2 + idx);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await reportService.getMonthlyReport(
        selectedMonth,
        selectedYear
      );
      setReport(data);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          'Gagal memuat laporan pendapatan bulanan.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    if (!report || report.transactions.length === 0) return;

    const lines: string[] = [];
    lines.push(
      `Laporan Pendapatan Bulanan Homestay Kita - ${report.period.label}`
    );
    lines.push(`Dasar Laporan,${escapeCsvField(report.period.basisNote)}`);
    lines.push(
      `Total Reservasi Lunas,${report.summary.totalReservations},Total Unit Terpesan,${report.summary.totalUnitsBooked},Total Pendapatan,${report.summary.totalRevenue}`
    );
    lines.push('');

    // Room breakdown section
    lines.push('REKAP PER TIPE KAMAR');
    lines.push(
      [
        'Tipe Kamar',
        'Jumlah Reservasi',
        'Total Unit',
        'Total Malam-Unit',
        'Kontribusi (%)',
        'Total Pendapatan (IDR)',
      ]
        .map(escapeCsvField)
        .join(',')
    );
    for (const r of report.byRoomType) {
      lines.push(
        [
          r.roomName,
          r.reservationsCount,
          r.unitsBooked,
          r.totalNights,
          `${r.revenueSharePercent}%`,
          r.totalRevenue,
        ]
          .map(escapeCsvField)
          .join(',')
      );
    }

    lines.push('');
    lines.push('RINCIAN TRANSAKSI SETTLEMENT');
    lines.push(
      [
        'Kode Booking',
        'Nama Tamu',
        'Email',
        'Telepon',
        'Tipe Kamar',
        'Jumlah Kamar',
        'Nomor Unit',
        'Tanggal Check-in',
        'Tanggal Check-out',
        'Durasi (Malam)',
        'Metode Pembayaran',
        'Status Reservasi',
        'Status Bayar',
        'Total Harga (IDR)',
      ]
        .map(escapeCsvField)
        .join(',')
    );

    for (const tx of report.transactions) {
      lines.push(
        [
          tx.bookingCode,
          tx.guestName,
          tx.guestEmail,
          tx.guestPhone,
          tx.roomName,
          tx.roomCount,
          tx.unitNumbers.join(' | '),
          tx.checkInDate,
          tx.checkOutDate,
          tx.nights,
          tx.paymentType.replace(/_/g, ' ').toUpperCase(),
          tx.status,
          tx.paymentStatus,
          tx.totalPrice,
        ]
          .map(escapeCsvField)
          .join(',')
      );
    }

    // Add UTF-8 BOM so Microsoft Excel reads Indonesian characters & formatting cleanly
    const csvContent = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const monthStr = String(report.period.month).padStart(2, '0');
    link.setAttribute(
      'download',
      `Laporan-Homestay-Kita-${report.period.year}-${monthStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const hasData = Boolean(report && report.transactions.length > 0);

  return (
    <AdminLayout
      title="Laporan Pendapatan Bulanan"
      subtitle="Rekapitulasi transaksi pembayaran lunas dan performa tiap tipe kamar per bulan"
    >
      {/* Print-Only Formal Header */}
      <div className="hidden print:block border-b-2 border-stone-800 pb-4 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">
              HOMESTAY KITA — LAPORAN PENDAPATAN BULANAN
            </h1>
            <p className="text-xs text-stone-600 mt-1">
              Periode: <strong>{report?.period.label}</strong> • Dasar:{' '}
              {report?.period.basisNote}
            </p>
          </div>
          <div className="text-right text-xs text-stone-600">
            <p>Dicetak pada:</p>
            <p className="font-semibold text-stone-800">
              {new Date().toLocaleString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              WIB
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Export Controls Bar (hidden on print) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm mb-6 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-2xl">
            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
                Bulan (Check-in)
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-sage-dark"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
                Tahun
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-semibold bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:border-sage-dark"
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={fetchReport}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs sm:text-sm font-semibold py-2.5 px-4 rounded-xl transition"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                <span>Muat Ulang</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={!hasData || loading}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-2xl transition shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet size={16} />
              <span>Ekspor CSV</span>
            </button>

            <button
              type="button"
              disabled={!hasData || loading}
              onClick={handlePrint}
              className="inline-flex items-center gap-2 bg-wood hover:bg-sage-dark text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-2xl transition shadow-sm disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Printer size={16} />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>

        <p className="text-[11px] text-stone-500 mt-3 flex items-center gap-1.5">
          <Calendar size={13} className="text-sage-dark shrink-0" />
          <span>
            Laporan ini menghitung seluruh reservasi dengan pembayaran{' '}
            <strong>Settlement</strong> yang tanggal <em>Check-in</em>-nya berada pada
            periode <strong>{report?.period.label || '...'}</strong>.
          </span>
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2 print:hidden">
          <AlertCircle size={18} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center text-sm text-stone-500">
          Menghitung laporan pendapatan periode {selectedMonth}/{selectedYear}...
        </div>
      ) : !hasData ? (
        <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center space-y-2 shadow-sm">
          <FileBarChart size={42} className="mx-auto text-stone-300" />
          <h3 className="font-serif text-xl font-bold text-stone-800">
            Tidak ada data pada periode yang dipilih
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
            Belum ada transaksi reservasi dengan pembayaran lunas (Settlement) yang
            memiliki tanggal Check-in pada bulan{' '}
            <strong>{report?.period.label}</strong>. Silakan pilih bulan atau tahun lain.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-wood to-sage-dark text-white rounded-2xl p-5 shadow-sm print:bg-none print:text-stone-900 print:border print:border-stone-300">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider opacity-85">
                  Total Pendapatan ({report!.period.label})
                </span>
                <Wallet size={18} className="print:hidden opacity-90" />
              </div>
              <p className="text-2xl font-bold">
                {formatRupiah(report!.summary.totalRevenue)}
              </p>
              <p className="text-[11px] opacity-85 mt-1">
                Transaksi Settlement terverifikasi
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  Jumlah Reservasi Lunas
                </span>
                <CheckCircle2 size={18} className="text-emerald-600 print:hidden" />
              </div>
              <p className="text-2xl font-bold text-stone-900">
                {report!.summary.totalReservations} Reservasi
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                Confirmed, Checked-in, & Completed
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  Volume Unit & Malam
                </span>
                <BedDouble size={18} className="text-sage-dark print:hidden" />
              </div>
              <p className="text-2xl font-bold text-stone-900">
                {report!.summary.totalUnitsBooked} Unit
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                Total {report!.summary.totalRoomNights} malam-unit terjual
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  Rata-rata per Transaksi
                </span>
                <Download size={18} className="text-wood print:hidden" />
              </div>
              <p className="text-2xl font-bold text-stone-900">
                {formatRupiah(report!.summary.averageOrderValue)}
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                Nilai rata-rata per booking
              </p>
            </div>
          </div>

          {/* Room Type Revenue Breakdown Table */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden print:rounded-xl print:shadow-none">
            <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/70">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Rekapitulasi Pendapatan per Tipe Kamar
              </h3>
              <p className="text-xs text-stone-500">
                Kontribusi pendapatan dan volume penyewaan masing-masing tipe kamar
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Tipe Kamar</th>
                    <th className="py-3 px-4 text-center">Reservasi</th>
                    <th className="py-3 px-4 text-center">Unit Terpesan</th>
                    <th className="py-3 px-4 text-center">Total Malam-Unit</th>
                    <th className="py-3 px-4 text-center">Kontribusi</th>
                    <th className="py-3 px-4 text-right">Total Pendapatan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {report!.byRoomType.map((row) => (
                    <tr key={row.roomId} className="hover:bg-stone-50/70">
                      <td className="py-3.5 px-4 font-semibold text-stone-900">
                        {row.roomName}
                        {row.isDeleted && (
                          <span className="ml-2 text-[10px] bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">
                            Diarsipkan
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium">
                        {row.reservationsCount}
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium">
                        {row.unitsBooked}
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium">
                        {row.totalNights}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block bg-sage/15 text-sage-dark font-bold text-xs px-2.5 py-0.5 rounded-full">
                          {row.revenueSharePercent}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-stone-900">
                        {formatRupiah(row.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-stone-50 border-t-2 border-stone-200 font-bold text-stone-900">
                    <td className="py-3.5 px-4">TOTAL KESELURUHAN</td>
                    <td className="py-3.5 px-4 text-center">
                      {report!.summary.totalReservations}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {report!.summary.totalUnitsBooked}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {report!.summary.totalRoomNights}
                    </td>
                    <td className="py-3.5 px-4 text-center">100%</td>
                    <td className="py-3.5 px-4 text-right text-wood">
                      {formatRupiah(report!.summary.totalRevenue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Itemized Settled Transactions Table */}
          <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden print:rounded-xl print:shadow-none">
            <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/70">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Rincian Transaksi Lunas ({report!.period.label})
              </h3>
              <p className="text-xs text-stone-500">
                Daftar reservasi berstatus pembayaran Settlement pada periode terpilih
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Kode Booking</th>
                    <th className="py-3 px-4">Tamu</th>
                    <th className="py-3 px-4">Kamar & Unit</th>
                    <th className="py-3 px-4">Menginap</th>
                    <th className="py-3 px-4">Metode Bayar</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {report!.transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-mono font-bold text-stone-900 whitespace-nowrap">
                        {tx.bookingCode}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-stone-900">{tx.guestName}</p>
                        <p className="text-[11px] text-stone-500">{tx.guestEmail}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-wood">
                          {tx.roomName} ({tx.roomCount}x)
                        </p>
                        <p className="text-[11px] font-mono text-stone-500">
                          Unit: {tx.unitNumbers.join(', ') || '-'}
                        </p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-stone-700">
                        {formatDateID(tx.checkInDate)} →{' '}
                        {formatDateID(tx.checkOutDate)}
                        <span className="block text-[11px] text-stone-400">
                          {tx.nights} malam
                        </span>
                      </td>
                      <td className="py-3 px-4 uppercase font-medium text-stone-700">
                        {tx.paymentType.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-stone-900 whitespace-nowrap">
                        {formatRupiah(tx.totalPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminReports;
