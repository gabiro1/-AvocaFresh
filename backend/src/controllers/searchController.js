import { globalSearch } from '../services/searchService.js';

export async function search(req, res, next) {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ success: true, data: { people: [], requests: [], batches: [], farmers: [], customers: [], partnerships: [] } });
    }
    const data = await globalSearch(q, req.user.role);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
