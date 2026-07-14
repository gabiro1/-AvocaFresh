export function getEmailDeliveryConfig(env = process.env) {
  const configured = env.EMAIL_PROVIDER === 'resend' && Boolean(env.RESEND_API_KEY) && Boolean(env.EMAIL_FROM);
  return { configured, provider: configured ? 'resend' : null, from: configured ? env.EMAIL_FROM : null };
}

export async function sendStaffInvitationEmail(data, { fetchImpl = globalThis.fetch, env = process.env } = {}) {
  const config = getEmailDeliveryConfig(env);
  if (!config.configured) throw new Error('Email provider is not configured');
  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from, to: [data.to], subject: 'Activate your AvocaFresh staff account',
      html: `<p>Hello ${escapeHtml(data.name || 'there')},</p><p>You have been invited to AvocaFresh as ${escapeHtml(data.role)}.</p><p><a href="${escapeHtml(data.activationUrl)}">Activate your account</a></p><p>This link expires in 48 hours and can only be used once.</p>`,
    }),
  });
  if (!response.ok) {
    const error = new Error(`Email provider rejected delivery (${response.status})`);
    error.code = 'EMAIL_PROVIDER_REJECTED';
    error.status = response.status;
    throw error;
  }
  return response.json().catch(() => ({}));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}
