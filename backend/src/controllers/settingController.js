import * as service from '../services/settingService.js';

export async function getAll(req, res, next) { try { res.json({ success: true, data: await service.getAll(req.user.role) }); } catch (e) { next(e); } }
export async function getGroup(req, res, next) { try { res.json({ success: true, data: await service.getGroup(req.params.group, req.user.role) }); } catch (e) { next(e); } }
export async function updateMany(req, res, next) { try { res.json({ success: true, data: await service.updateMany(req.validatedBody.settings, req.user.role) }); } catch (e) { next(e); } }
export async function resetDefaults(req, res, next) { try { res.json({ success: true, data: await service.resetDefaults(req.user.role) }); } catch (e) { next(e); } }
