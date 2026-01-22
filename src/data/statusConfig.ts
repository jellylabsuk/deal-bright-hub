import { StatusConfig, RFQStatus } from '@/types';

export const STATUS_CONFIG: StatusConfig[] = [
  { id: 'new', label: 'New (Untriaged)', color: 'bg-status-new', order: 1 },
  { id: 'claimed', label: 'Claimed / In Progress', color: 'bg-status-claimed', order: 2 },
  { id: 'pricing_requested', label: 'Supplier Pricing Requested', color: 'bg-status-pricing-requested', order: 3 },
  { id: 'prices_received', label: 'Supplier Prices Received', color: 'bg-status-prices-received', order: 4 },
  { id: 'quote_building', label: 'Quote Building', color: 'bg-status-quote-building', order: 5 },
  { id: 'quote_sent', label: 'Quote Sent to Client', color: 'bg-status-quote-sent', order: 6 },
  { id: 'negotiation', label: 'Client Negotiation', color: 'bg-status-negotiation', order: 7 },
  { id: 'approved', label: 'Approved by Client', color: 'bg-status-approved', order: 8 },
  { id: 'payment_pending', label: 'Payment Pending', color: 'bg-status-payment-pending', order: 9 },
  { id: 'paid', label: 'Paid (Confirmed)', color: 'bg-status-paid', order: 10 },
  { id: 'ordered', label: 'Ordered from Supplier', color: 'bg-status-ordered', order: 11 },
  { id: 'completed', label: 'Delivered / Completed', color: 'bg-status-completed', order: 12 },
  { id: 'lost', label: 'Lost / Closed', color: 'bg-status-lost', order: 13 },
];

export const getStatusConfig = (status: RFQStatus): StatusConfig => {
  return STATUS_CONFIG.find(s => s.id === status) || STATUS_CONFIG[0];
};

export const getStatusLabel = (status: RFQStatus): string => {
  return getStatusConfig(status).label;
};

export const getStatusColor = (status: RFQStatus): string => {
  return getStatusConfig(status).color;
};

export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: 'bg-priority-low', textColor: 'text-white' },
  medium: { label: 'Medium', color: 'bg-priority-medium', textColor: 'text-white' },
  high: { label: 'High', color: 'bg-priority-high', textColor: 'text-white' },
  urgent: { label: 'Urgent', color: 'bg-priority-urgent', textColor: 'text-white' },
};

export const LOST_REASONS = [
  'Price too high',
  'Lead time too long',
  'Client went with competitor',
  'Client cancelled project',
  'Unable to source items',
  'No response from client',
  'Other',
];
