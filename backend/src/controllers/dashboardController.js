import * as dashboardService from '../services/dashboardService.js';

export async function getOverview(req, res, next) {
  try {
    const result = await dashboardService.getOverview(req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
