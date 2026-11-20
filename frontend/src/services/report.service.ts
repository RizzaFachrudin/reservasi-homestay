import apiService from './api.service';

export interface DashboardOpRow {
  id: string;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  roomName: string;
  roomCount: number;
  unitNumbers: string[];
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: 'Pending' | 'Confirmed' | 'Checked-in' | 'Completed' | 'Cancelled' | string;
  paymentStatus?: string;
}

export interface RoomOccupancyRow {
  id: string;
  name: string;
  status: 'Available' | 'Maintenance';
  pricePerNight: number;
  totalUnits: number;
  activeUnits: number;
  maintenanceUnits: number;
  occupiedUnitsNow: number;
  bookedTonightUnits: number;
  availableUnitsToday: number;
  occupancyPercent: number;
}

export interface AdminDashboardResponse {
  todayWib: string;
  currentMonth: {
    month: number;
    year: number;
    label: string;
  };
  rooms: {
    totalRoomTypes: number;
    totalUnits: number;
    activeUnits: number;
    maintenanceUnits: number;
    occupiedUnitsNow: number;
    bookedTonightUnits: number;
    availableUnitsToday: number;
    occupancyRateNow: number;
    occupancyRateTonight: number;
    facilitiesCount: number;
  };
  reservations: {
    pendingCount: number;
    pendingUnits: number;
    checkInTodayCount: number;
    checkInTodayUnits: number;
    checkInRemainingCount: number;
    checkInRemainingUnits: number;
    checkOutTodayCount: number;
    checkOutTodayUnits: number;
    checkOutRemainingCount: number;
    checkOutRemainingUnits: number;
  };
  revenue: {
    monthlyTotal: number;
    monthlyTransactions: number;
    monthlyUnitsBooked: number;
  };
  roomOccupancy: RoomOccupancyRow[];
  arrivingTodayList: DashboardOpRow[];
  checkingOutTodayList: DashboardOpRow[];
  recentReservations: DashboardOpRow[];
}

export interface MonthlyReportRoomBreakdown {
  roomId: string;
  roomName: string;
  isDeleted: boolean;
  reservationsCount: number;
  unitsBooked: number;
  totalNights: number;
  totalRevenue: number;
  revenueSharePercent: number;
}

export interface MonthlyReportTransaction {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomId: string;
  roomName: string;
  roomCount: number;
  unitNumbers: string[];
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guestCount: number;
  totalPrice: number;
  status: string;
  paymentType: string;
  paymentStatus: string;
  transactionId: string | null;
  settledAt: string | null;
}

export interface MonthlyReportResponse {
  period: {
    month: number;
    year: number;
    label: string;
    basisNote: string;
  };
  summary: {
    totalReservations: number;
    totalUnitsBooked: number;
    totalRoomNights: number;
    totalRevenue: number;
    averageOrderValue: number;
  };
  byRoomType: MonthlyReportRoomBreakdown[];
  transactions: MonthlyReportTransaction[];
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const reportService = {
  getDashboardStats: async (): Promise<AdminDashboardResponse> => {
    const res = await apiService.get<ApiResponse<AdminDashboardResponse>>(
      '/admin/dashboard'
    );
    return res.data;
  },

  getMonthlyReport: async (
    month: number,
    year: number
  ): Promise<MonthlyReportResponse> => {
    const res = await apiService.get<ApiResponse<MonthlyReportResponse>>(
      `/admin/reports/monthly?month=${month}&year=${year}`
    );
    return res.data;
  },
};
