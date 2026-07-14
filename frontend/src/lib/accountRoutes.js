const requestDetail = /^\/account\/requests\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const exact = new Set(['/account', '/account/requests', '/account/profile', '/account/notifications']);
export function isSafeAccountActionUrl(value) {
  if (typeof value !== 'string' || value.includes('\\') || value.includes('?') || value.includes('#') || value.includes('%')) return false;
  if (value.split('/').some((part) => part === '.' || part === '..')) return false;
  return exact.has(value) || requestDetail.test(value);
}
export function safeAccountActionUrl(value) { return isSafeAccountActionUrl(value) ? value : null; }
