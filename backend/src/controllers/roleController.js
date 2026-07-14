import * as roleService from '../services/roleService.js';

export async function list(req, res, next) {
  try { res.json({ success: true, data: await roleService.listRoles() }); } catch (e) { next(e); }
}

export async function detail(req, res, next) {
  try { res.json({ success: true, data: await roleService.getRole(req.params.id) }); } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const role = await roleService.createRole(req.validatedBody);
    res.status(201).json({ success: true, data: role });
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try { res.json({ success: true, data: await roleService.updateRole(req.params.id, req.validatedBody) }); } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try { res.json({ success: true, data: await roleService.deleteRole(req.params.id) }); } catch (e) { next(e); }
}
