import * as impactService from '../services/impactService.js';

export async function getPublic(req, res, next) {
  try {
    const result = await impactService.getPublic();
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAll(req, res, next) {
  try {
    const result = await impactService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const result = await impactService.create(req.validatedBody, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
