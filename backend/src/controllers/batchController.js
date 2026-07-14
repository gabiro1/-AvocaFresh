import * as batchService from '../services/batchService.js';

export async function getAll(req, res, next) {
  try {
    const result = await batchService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const result = await batchService.getById(req.validatedParams.id);
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getQualityTests(req, res, next) {
  try { res.json(await batchService.getQualityTests(req.validatedQuery)); } catch (error) { next(error); }
}

export async function create(req, res, next) {
  try {
    const result = await batchService.create(req.validatedBody, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const result = await batchService.update(req.validatedParams.id, req.validatedBody, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function addQualityTest(req, res, next) {
  try {
    const result = await batchService.addQualityTest(req.validatedParams.id, req.validatedBody, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
