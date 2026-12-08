import { getAdminDashboardData } from '../services/dashboardService.js';

export async function getDashboardHandler(req, res, next) {
  try {
    const data = await getAdminDashboardData();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}