import * as farmerService from '../services/farmerService.js';

export async function getAll(req, res, next) {
  try {
    const result = await farmerService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const result = await farmerService.getById(req.validatedParams.id);
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const result = await farmerService.create(req.validatedBody);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
