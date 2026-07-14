export const PRODUCE_TYPES = [
  { value: 'HASS', label: 'Hass Avocado' },
  { value: 'FUERTE', label: 'Fuerte Avocado' },
  { value: 'REED', label: 'Reed Avocado' },
];

export const REQUEST_STATUS = {
  NEW: { label: 'New', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300' },
  CONTACTED: { label: 'Contacted', color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' },
  ASSESSING: { label: 'Assessing', color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' },
  TRIAL_APPROVED: { label: 'Trial Approved', color: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' },
  APPROVED: { label: 'Approved', color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
  REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300' },
  FULFILLED: { label: 'Fulfilled', color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
};

export const BATCH_STATUS = {
  PLANNED: { label: 'Planned', color: 'bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
  PACKAGED: { label: 'Packaged', color: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' },
  SHIPPED: { label: 'Shipped', color: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300' },
};

export const QC_RESULT = {
  PASS: { label: 'Pass', color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
  FAIL: { label: 'Fail', color: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300' },
  CONDITIONAL: { label: 'Conditional', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300' },
};

export const CUSTOMER_TYPES = [
  { value: 'WHOLESALE', label: 'Wholesale' },
  { value: 'RETAIL', label: 'Retail' },
  { value: 'DISTRIBUTOR', label: 'Distributor' },
  { value: 'PROCESSOR', label: 'Processor' },
];

export const CLIENT_TYPES = [
  { value: 'FARMER', label: 'Farmer' },
  { value: 'COOPERATIVE', label: 'Cooperative' },
  { value: 'PACKHOUSE', label: 'Packhouse' },
  { value: 'EXPORTER', label: 'Exporter' },
  { value: 'AGRIBUSINESS', label: 'Agribusiness' },
  { value: 'OTHER', label: 'Other' },
];

export const REGISTERABLE_ROLES = [
  { value: 'CLIENT', label: 'Client' },
  { value: 'OPERATIONS', label: 'Operations Staff' },
  { value: 'QUALITY_CONTROL', label: 'Quality Control Staff' },
  { value: 'SALES', label: 'Sales Staff' },
  { value: 'IMPACT_MANAGER', label: 'Impact Manager' },
];

export const ROLES = {
  ADMIN: { label: 'Admin', color: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300' },
  EXECUTIVE: { label: 'Executive', color: 'bg-slate-100 text-slate-800 dark:bg-slate-500/20 dark:text-slate-300' },
  OPERATIONS: { label: 'Operations', color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300' },
  QUALITY_CONTROL: { label: 'Quality Control', color: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' },
  SALES: { label: 'Sales', color: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300' },
  IMPACT_MANAGER: { label: 'Impact Manager', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300' },
  CLIENT: { label: 'Client', color: 'bg-avoca-100 text-avoca-800 dark:bg-avoca-500/20 dark:text-avoca-300' },
};

export const PERMISSIONS = {
  REQUEST_MANAGE: 'request:manage',
  BATCH_MANAGE: 'batch:manage',
  QC_MANAGE: 'qc:manage',
  CUSTOMER_MANAGE: 'customer:manage',
  FARMER_MANAGE: 'farmer:manage',
  IMPACT_VIEW: 'impact:view',
  IMPACT_MANAGE: 'impact:manage',
  PARTNERSHIP_MANAGE: 'partnership:manage',
  USER_MANAGE: 'user:manage',
  ROLE_MANAGE: 'role:manage',
  SETTINGS_MANAGE: 'settings:manage',
  SYSTEM_SETTINGS: 'system:settings',
};
