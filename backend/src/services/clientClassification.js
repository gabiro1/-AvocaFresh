export function clientTypeToCustomerType(clientType) {
  if (clientType === 'EXPORTER') return 'DISTRIBUTOR';
  if (clientType === 'PACKHOUSE' || clientType === 'AGRIBUSINESS') return 'PROCESSOR';
  return 'WHOLESALE';
}

export function effectiveClientTypeForProfileUpdate(data, current) {
  return data.clientType ?? current?.clientProfile?.clientType ?? 'OTHER';
}
