import * as service from '../services/accountService.js';

export async function getProfile(req, res, next) { try { res.json({ success: true, data: await service.getProfile(req.user.id) }); } catch (e) { next(e); } }
export async function getSelfProfile(req, res, next) { try { res.json({ success: true, data: await service.getSelfProfile(req.user.id) }); } catch (e) { next(e); } }
export async function updateSelfProfile(req, res, next) { try { res.json({ success: true, data: await service.updateSelfProfile(req.user.id, req.validatedBody) }); } catch (e) { next(e); } }
export async function getOverview(req, res, next) { try { res.json({ success: true, data: await service.getOverview(req.user.id) }); } catch (e) { next(e); } }
export async function updateProfile(req, res, next) { try { res.json({ success: true, data: await service.updateProfile(req.user.id, req.validatedBody) }); } catch (e) { next(e); } }
export async function getRequests(req, res, next) { try { const result = await service.getRequests(req.user.id, req.validatedQuery); res.json({ success: true, data: result.items, pagination: result.pagination }); } catch (e) { next(e); } }
export async function getRequest(req, res, next) { try { const data = await service.getRequest(req.user.id, req.validatedParams.id); if (!data) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Request not found' } }); res.json({ success: true, data }); } catch (e) { next(e); } }
export async function getNotifications(req, res, next) { try { const result = await service.getNotifications(req.user.id, req.validatedQuery); res.json({ success: true, data: result.items, pagination: result.pagination }); } catch (e) { next(e); } }
export async function getUnreadNotificationCount(req, res, next) { try { res.json({ success: true, data: { unreadCount: await service.getUnreadCount(req.user.id) } }); } catch (e) { next(e); } }
export async function markNotificationRead(req, res, next) { try { if (!await service.markNotificationRead(req.user.id, req.validatedParams.id)) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Notification not found' } }); res.json({ success: true }); } catch (e) { next(e); } }
export async function markAllNotificationsRead(req, res, next) { try { res.json({ success: true, data: { updated: await service.markAllNotificationsRead(req.user.id) } }); } catch (e) { next(e); } }
