import { AppError } from '../errors/AppError.js';

export async function assertScopedCursor(model, cursor, where) {
  if (!cursor) return;
  const record = await model.findFirst({ where: { AND: [where || {}, { id: cursor }] }, select: { id: true } });
  if (!record) throw new AppError('Cursor is not valid for the current filters', 400, 'INVALID_CURSOR');
}

export function cursorArgs(cursor) {
  return { cursor: cursor ? { id: cursor } : undefined, skip: cursor ? 1 : undefined };
}
