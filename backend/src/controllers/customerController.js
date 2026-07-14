import * as customerService from '../services/customerService.js';

export async function getAll(req, res, next) {
  try {
    const result = await customerService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const result = await customerService.getById(req.validatedParams.id);
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const result = await customerService.create(req.validatedBody);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
