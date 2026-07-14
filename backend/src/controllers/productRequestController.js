import * as productRequestService from '../services/productRequestService.js';

export async function create(req, res, next) {
  try {
    const result = await productRequestService.create(req.validatedBody, req.user);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAll(req, res, next) {
  try {
    const result = await productRequestService.getAll(req.validatedQuery);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const result = await productRequestService.getById(req.validatedParams.id);
    if (!result.success) {
      return res.status(404).json(result);
    }
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const result = await productRequestService.updateStatus(
      req.validatedParams.id,
      req.validatedBody.status,
      req.user.id
    );
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function addNote(req, res, next) {
  try {
    const result = await productRequestService.addNote(
      req.validatedParams.id,
      req.validatedBody.content,
      req.user.id
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}
