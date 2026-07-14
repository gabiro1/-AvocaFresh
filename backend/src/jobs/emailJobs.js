export function buildProductRequestEmailJob(request) {
  return {
    name: 'product-request-confirmation',
    data: {
      to: request.email,
      subject: `Product Request Received - ${request.reference}`,
      reference: request.reference,
      company: request.company,
      produceType: request.produceType,
      quantity: request.quantity,
      unit: request.unit,
    },
  };
}

export function buildPartnershipEmailJob(inquiry) {
  return {
    name: 'partnership-acknowledgment',
    data: {
      to: inquiry.email,
      subject: `Partnership Inquiry Received - ${inquiry.company}`,
      company: inquiry.company,
      contactName: inquiry.contactName,
      partnershipType: inquiry.partnershipType,
    },
  };
}

export function buildStaffInvitationEmailJob(invitation, activationUrl) {
  return { name: 'staff-invitation', data: { invitationId: invitation.id, to: invitation.email, name: invitation.name, role: invitation.role, activationUrl } };
}

export function isTerminalJobFailure(job) {
  return (job?.attemptsMade || 0) >= (job?.opts?.attempts || 1);
}
