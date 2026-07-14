import * as wasteCollectionService from '../services/wasteCollectionService.js';

export async function getAll(req, res, next) {
  try {
    const result = await wasteCollectionService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const result = await wasteCollectionService.create(req.validatedBody);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
