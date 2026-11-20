import prisma from '../config/database';

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export class ReportService {
  /**
   * Current date parts in WIB (Asia/Jakarta, UTC+7)
   */
  private getTodayWibParts() {
    const wibMs = Date.now() + 7 * 60 * 60 * 1000;
    const d = new Date(wibMs);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1; // 1..12
    const day = d.getUTCDate();
    const todayStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return { year, month, day, todayStr };
  }

  private formatDateStr(val: Date | string): string {
    return val instanceof Date ? val.toISOString().split('T')[0] : String(val);
  }

  private getMonthDateRange(year: number, month: number) {
    const startStr = `${year}-${String(month).padStart(2, '0')}-01`;
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const endStr = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

    return {
      startDate: new Date(`${startStr}T00:00:00.000Z`),
      endDate: new Date(`${endStr}T00:00:00.000Z`),
      startStr,
      label: `${INDONESIAN_MONTHS[month - 1]} ${year}`,
    };
  }

  /**
   * GET /api/admin/dashboard (SF-11)
   * Operational & revenue summary for Admin Dashboard including multi-unit occupancy today
   */
  async getDashboardStats() {
    const { year, month, todayStr } = this.getTodayWibParts();
    const todayDate = new Date(`${todayStr}T00:00:00.000Z`);
    const tomorrowDate = new Date(todayDate.getTime() + 24 * 60 * 60 * 1000);
    const monthRange = this.getMonthDateRange(year, month);

    const [
      rooms,
      facilitiesCount,
      checkedInUnitRows,
      tonightHeldUnitRows,
      pendingCount,
      checkInTodayRows,
      checkOutTodayRows,
      monthlySettledRows,
      recentReservations,
    ] = await Promise.all([
      prisma.room.findMany({
        where: { deletedAt: null },
        include: {
          units: true,
        },
        orderBy: { id: 'asc' },
      }),
      prisma.facility.count(),
      // Units physically occupied right now by Checked-in guests
      prisma.reservationUnit.findMany({
        where: {
          reservation: {
            status: 'Checked_in',
          },
          unit: {
            room: { deletedAt: null },
          },
        },
        select: { unitId: true },
      }),
      // Units held/occupied for tonight ([today, tomorrow))
      prisma.reservationUnit.findMany({
        where: {
          reservation: {
            status: { in: ['Pending', 'Confirmed', 'Checked_in'] },
            checkInDate: { lt: tomorrowDate },
            checkOutDate: { gt: todayDate },
          },
          unit: {
            room: { deletedAt: null },
          },
        },
        select: { unitId: true },
      }),
      // Pending reservations awaiting payment
      prisma.reservation.aggregate({
        where: { status: 'Pending' },
        _count: { _all: true },
        _sum: { roomCount: true },
      }),
      // Check-in schedule today (Confirmed + already Checked-in today)
      prisma.reservation.findMany({
        where: {
          checkInDate: todayDate,
          status: { in: ['Confirmed', 'Checked_in'] },
        },
        include: {
          user: { select: { name: true, phoneNumber: true } },
          room: { select: { name: true } },
          units: { include: { unit: { select: { unitNumber: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      // Check-out schedule today (Checked-in + already Completed today)
      prisma.reservation.findMany({
        where: {
          checkOutDate: todayDate,
          status: { in: ['Checked_in', 'Completed'] },
        },
        include: {
          user: { select: { name: true, phoneNumber: true } },
          room: { select: { name: true } },
          units: { include: { unit: { select: { unitNumber: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      // Current month revenue (BR-16: Settlement grouped by check_in_date)
      prisma.reservation.findMany({
        where: {
          checkInDate: {
            gte: monthRange.startDate,
            lt: monthRange.endDate,
          },
          status: { in: ['Confirmed', 'Checked_in', 'Completed'] },
          payment: { status: 'Settlement' },
        },
        select: {
          totalPrice: true,
          roomCount: true,
        },
      }),
      // 5 latest non-cancelled reservations
      prisma.reservation.findMany({
        where: {
          status: { not: 'Cancelled' },
        },
        include: {
          user: { select: { name: true } },
          room: { select: { name: true } },
          payment: { select: { status: true } },
          units: { include: { unit: { select: { unitNumber: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    const checkedInUnitIds = new Set(checkedInUnitRows.map((r) => r.unitId.toString()));
    const tonightHeldUnitIds = new Set(tonightHeldUnitRows.map((r) => r.unitId.toString()));

    let totalUnits = 0;
    let activeUnits = 0;
    let maintenanceUnits = 0;
    let occupiedUnitsNow = 0;
    let bookedTonightUnits = 0;
    let availableUnitsToday = 0;

    const roomOccupancy = rooms.map((room) => {
      const rTotal = room.units.length;
      let rActive = 0;
      let rMaintenance = 0;
      let rOccupiedNow = 0;
      let rBookedTonight = 0;
      let rAvailable = 0;

      for (const u of room.units) {
        const uid = u.id.toString();
        const isUnitAvailable = room.status === 'Available' && u.status === 'Available';
        if (isUnitAvailable) {
          rActive += 1;
        } else {
          rMaintenance += 1;
        }

        if (checkedInUnitIds.has(uid)) {
          rOccupiedNow += 1;
        }
        if (tonightHeldUnitIds.has(uid)) {
          rBookedTonight += 1;
        } else if (!checkedInUnitIds.has(uid) && isUnitAvailable) {
          rAvailable += 1;
        }
      }

      totalUnits += rTotal;
      activeUnits += rActive;
      maintenanceUnits += rMaintenance;
      occupiedUnitsNow += rOccupiedNow;
      bookedTonightUnits += rBookedTonight;
      availableUnitsToday += rAvailable;

      return {
        id: room.id.toString(),
        name: room.name,
        status: room.status,
        pricePerNight: Number(room.pricePerNight),
        totalUnits: rTotal,
        activeUnits: rActive,
        maintenanceUnits: rMaintenance,
        occupiedUnitsNow: rOccupiedNow,
        bookedTonightUnits: rBookedTonight,
        availableUnitsToday: rAvailable,
        occupancyPercent:
          rActive > 0 ? Math.min(100, Math.round((rOccupiedNow / rActive) * 100)) : 0,
      };
    });

    const occupancyRateNow =
      activeUnits > 0 ? Math.min(100, Math.round((occupiedUnitsNow / activeUnits) * 100)) : 0;
    const occupancyRateTonight =
      activeUnits > 0
        ? Math.min(100, Math.round((bookedTonightUnits / activeUnits) * 100))
        : 0;

    const checkInRemaining = checkInTodayRows.filter((r) => r.status === 'Confirmed');
    const checkInUnitsTotal = checkInTodayRows.reduce((acc, r) => acc + (r.roomCount ?? 1), 0);
    const checkInRemainingUnits = checkInRemaining.reduce(
      (acc, r) => acc + (r.roomCount ?? 1),
      0
    );

    const checkOutRemaining = checkOutTodayRows.filter((r) => r.status === 'Checked_in');
    const checkOutUnitsTotal = checkOutTodayRows.reduce((acc, r) => acc + (r.roomCount ?? 1), 0);
    const checkOutRemainingUnits = checkOutRemaining.reduce(
      (acc, r) => acc + (r.roomCount ?? 1),
      0
    );

    const monthlyRevenue = monthlySettledRows.reduce(
      (sum, r) => sum + Number(r.totalPrice),
      0
    );
    const monthlyUnitsBooked = monthlySettledRows.reduce(
      (sum, r) => sum + (r.roomCount ?? 1),
      0
    );

    const mapOpRow = (r: any) => ({
      id: r.id.toString(),
      bookingCode: r.bookingCode,
      guestName: r.user?.name || '-',
      guestPhone: r.user?.phoneNumber || '-',
      roomName: r.room?.name || '-',
      roomCount: r.roomCount ?? 1,
      unitNumbers: (r.units || [])
        .map((ru: any) => ru.unit.unitNumber)
        .sort((a: string, b: string) =>
          a.localeCompare(b, undefined, { numeric: true })
        ),
      checkInDate: this.formatDateStr(r.checkInDate),
      checkOutDate: this.formatDateStr(r.checkOutDate),
      totalPrice: Number(r.totalPrice || 0),
      status: r.status === 'Checked_in' ? 'Checked-in' : r.status,
      paymentStatus: r.payment?.status || undefined,
    });

    return {
      todayWib: todayStr,
      currentMonth: {
        month,
        year,
        label: monthRange.label,
      },
      rooms: {
        totalRoomTypes: rooms.length,
        totalUnits,
        activeUnits,
        maintenanceUnits,
        occupiedUnitsNow,
        bookedTonightUnits,
        availableUnitsToday,
        occupancyRateNow,
        occupancyRateTonight,
        facilitiesCount,
      },
      reservations: {
        pendingCount: pendingCount._count._all,
        pendingUnits: pendingCount._sum.roomCount || 0,
        checkInTodayCount: checkInTodayRows.length,
        checkInTodayUnits: checkInUnitsTotal,
        checkInRemainingCount: checkInRemaining.length,
        checkInRemainingUnits,
        checkOutTodayCount: checkOutTodayRows.length,
        checkOutTodayUnits: checkOutUnitsTotal,
        checkOutRemainingCount: checkOutRemaining.length,
        checkOutRemainingUnits,
      },
      revenue: {
        monthlyTotal: monthlyRevenue,
        monthlyTransactions: monthlySettledRows.length,
        monthlyUnitsBooked,
      },
      roomOccupancy,
      arrivingTodayList: checkInTodayRows.slice(0, 8).map(mapOpRow),
      checkingOutTodayList: checkOutTodayRows.slice(0, 8).map(mapOpRow),
      recentReservations: recentReservations.map(mapOpRow),
    };
  }

  /**
   * GET /api/admin/reports/monthly?month=&year= (SF-17, BR-16)
   * Monthly revenue & reservation recap grouped by check_in_date for Settlement payments
   */
  async getMonthlyReport(monthParam?: number, yearParam?: number) {
    const todayParts = this.getTodayWibParts();
    const month = monthParam ?? todayParts.month;
    const year = yearParam ?? todayParts.year;

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      throw new Error('INVALID_REPORT_PERIOD');
    }

    const monthRange = this.getMonthDateRange(year, month);

    const reservations = await prisma.reservation.findMany({
      where: {
        checkInDate: {
          gte: monthRange.startDate,
          lt: monthRange.endDate,
        },
        status: { in: ['Confirmed', 'Checked_in', 'Completed'] },
        payment: {
          status: 'Settlement',
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
          },
        },
        room: {
          select: {
            id: true,
            name: true,
            pricePerNight: true,
            deletedAt: true,
          },
        },
        payment: true,
        units: {
          include: {
            unit: {
              select: { unitNumber: true },
            },
          },
        },
      },
      orderBy: [{ checkInDate: 'asc' }, { createdAt: 'asc' }],
    });

    let totalRevenue = 0;
    let totalUnitsBooked = 0;
    let totalNights = 0;

    const roomMap = new Map<
      string,
      {
        roomId: string;
        roomName: string;
        isDeleted: boolean;
        reservationsCount: number;
        unitsBooked: number;
        totalNights: number;
        totalRevenue: number;
      }
    >();

    const transactions = reservations.map((r) => {
      const checkInStr = this.formatDateStr(r.checkInDate);
      const checkOutStr = this.formatDateStr(r.checkOutDate);
      const inMs = new Date(`${checkInStr}T00:00:00.000Z`).getTime();
      const outMs = new Date(`${checkOutStr}T00:00:00.000Z`).getTime();
      const nights = Math.max(1, Math.round((outMs - inMs) / (24 * 60 * 60 * 1000)));

      const price = Number(r.totalPrice);
      const roomCount = r.roomCount ?? 1;

      totalRevenue += price;
      totalUnitsBooked += roomCount;
      totalNights += nights * roomCount;

      const rId = r.roomId.toString();
      const existing = roomMap.get(rId) || {
        roomId: rId,
        roomName: r.room?.name || `Kamar #${rId}`,
        isDeleted: Boolean(r.room?.deletedAt),
        reservationsCount: 0,
        unitsBooked: 0,
        totalNights: 0,
        totalRevenue: 0,
      };
      existing.reservationsCount += 1;
      existing.unitsBooked += roomCount;
      existing.totalNights += nights * roomCount;
      existing.totalRevenue += price;
      roomMap.set(rId, existing);

      return {
        id: r.id.toString(),
        bookingCode: r.bookingCode,
        guestName: r.user?.name || '-',
        guestEmail: r.user?.email || '-',
        guestPhone: r.user?.phoneNumber || '-',
        roomId: rId,
        roomName: r.room?.name || `Kamar #${rId}`,
        roomCount,
        unitNumbers: (r.units || [])
          .map((ru) => ru.unit.unitNumber)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
        checkInDate: checkInStr,
        checkOutDate: checkOutStr,
        nights,
        guestCount: r.guestCount,
        totalPrice: price,
        status: r.status === 'Checked_in' ? 'Checked-in' : r.status,
        paymentType: r.payment?.paymentType || '-',
        paymentStatus: r.payment?.status || 'Settlement',
        transactionId: r.payment?.transactionId || null,
        settledAt: r.payment?.updatedAt ? r.payment.updatedAt.toISOString() : null,
      };
    });

    const byRoomType = Array.from(roomMap.values())
      .map((item) => ({
        ...item,
        revenueSharePercent:
          totalRevenue > 0
            ? Number(((item.totalRevenue / totalRevenue) * 100).toFixed(1))
            : 0,
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue);

    return {
      period: {
        month,
        year,
        label: monthRange.label,
        basisNote: 'Berdasarkan bulan tanggal Check-in untuk transaksi berstatus Settlement',
      },
      summary: {
        totalReservations: transactions.length,
        totalUnitsBooked,
        totalRoomNights: totalNights,
        totalRevenue,
        averageOrderValue:
          transactions.length > 0 ? Math.round(totalRevenue / transactions.length) : 0,
      },
      byRoomType,
      transactions,
    };
  }
}

export default new ReportService();
