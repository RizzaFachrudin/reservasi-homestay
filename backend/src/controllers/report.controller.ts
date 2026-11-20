import { Request, Response } from 'express';
import reportService from '../services/report.service';
import { sendSuccess, sendError } from '../utils/response.util';

export class ReportController {
  /**
   * GET /api/admin/dashboard (SF-11)
   * Admin operational & revenue summary
   */
  async getDashboardStats(_req: Request, res: Response): Promise<void> {
    try {
      const stats = await reportService.getDashboardStats();
      sendSuccess(res, 'Statistik dashboard admin berhasil diambil', stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      sendError(res, 'Gagal mengambil statistik dashboard admin', 500);
    }
  }

  /**
   * GET /api/admin/reports/monthly?month=&year= (SF-17, BR-16)
   * Monthly revenue & reservation breakdown
   */
  async getMonthlyReport(req: Request, res: Response): Promise<void> {
    try {
      const rawMonth = req.query.month;
      const rawYear = req.query.year;

      const month =
        rawMonth !== undefined && String(rawMonth).trim() !== ''
          ? Number(rawMonth)
          : undefined;
      const year =
        rawYear !== undefined && String(rawYear).trim() !== ''
          ? Number(rawYear)
          : undefined;

      const report = await reportService.getMonthlyReport(month, year);
      sendSuccess(res, 'Laporan pendapatan bulanan berhasil diambil', report);
    } catch (error: any) {
      if (error?.message === 'INVALID_REPORT_PERIOD') {
        sendError(
          res,
          'Parameter bulan (1-12) dan tahun (2000-2100) tidak valid',
          400
        );
        return;
      }

      console.error('Error fetching monthly report:', error);
      sendError(res, 'Gagal mengambil laporan pendapatan bulanan', 500);
    }
  }
}

export default new ReportController();
