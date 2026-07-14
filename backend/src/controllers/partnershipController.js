import * as service from '../services/partnershipService.js';
export async function create(req,res,next){try{res.status(201).json(await service.create(req.validatedBody));}catch(e){next(e)}}
export async function getAll(req,res,next){try{res.json(await service.getAll(req.validatedQuery));}catch(e){next(e)}}
export async function getById(req,res,next){try{const r=await service.getById(req.validatedParams.id);res.status(r.success?200:404).json(r)}catch(e){next(e)}}
export async function updateStatus(req,res,next){try{res.json(await service.updateStatus(req.validatedParams.id,req.validatedBody.status,req.user.id));}catch(e){next(e)}}
