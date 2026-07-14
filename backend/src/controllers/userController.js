import * as userService from '../services/userService.js';
import { AppError } from '../errors/AppError.js';
import { getEmailDeliveryConfig } from '../services/emailProvider.js';
import { buildStaffInvitationEmailJob } from '../jobs/emailJobs.js';

const ip = (req) => req.ip || req.socket?.remoteAddress || null;
export async function list(req, res, next) { try { res.json({ success: true, ...(await userService.listUsers(req.validatedQuery)) }); } catch (error) { next(error); } }
export async function detail(req, res, next) { try { res.json({ success: true, data: await userService.getUser(req.validatedParams.id) }); } catch (error) { next(error); } }
export async function invite(req, res, next) {
  try {
    const delivery = getEmailDeliveryConfig();
    const queueConfigured = Boolean(process.env.REDIS_URL);
    if (process.env.NODE_ENV === 'production' && (!delivery.configured || !queueConfigured)) throw new AppError('Staff invitation delivery is unavailable', 503, 'EMAIL_DELIVERY_UNAVAILABLE');
    const result = await userService.inviteUser(req.validatedBody, req.user, ip(req));
    const activationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/accept-invite/${result.token}`;
    if (delivery.configured && queueConfigured) {
      try {
        const { enqueueStaffInvitation } = await import('../queues/invitationProducer.js');
        const job = buildStaffInvitationEmailJob(result.invitation, activationUrl);
        await enqueueStaffInvitation(job);
      } catch {
        await userService.compensateFailedInvitation(result);
        throw new AppError('Invitation delivery could not be queued', 503, 'DELIVERY_FAILED');
      }
      return res.status(201).json({ success: true, data: { user: result.user, deliveryStatus: 'QUEUED' } });
    }
    res.status(201).json({ success: true, data: { user: result.user, deliveryStatus: 'NOT_CONFIGURED', ...(process.env.NODE_ENV !== 'production' ? { activationUrl } : {}) } });
  } catch (error) { next(error); }
}
export async function role(req, res, next) { try { res.json({ success: true, data: await userService.updateRole(req.validatedParams.id, req.validatedBody.role, req.user, ip(req)) }); } catch (error) { next(error); } }
export async function status(req, res, next) { try { res.json({ success: true, data: await userService.updateStatus(req.validatedParams.id, req.validatedBody.status, req.user, ip(req)) }); } catch (error) { next(error); } }
export async function inspectInvitation(req, res, next) { try { res.json({ success: true, data: await userService.inspectInvitation(req.validatedParams.token) }); } catch (error) { next(error); } }
export async function acceptInvitation(req, res, next) { try { res.json({ success: true, data: { user: await userService.acceptInvitation(req.validatedParams.token, req.validatedBody.password, ip(req)) } }); } catch (error) { next(error); } }
