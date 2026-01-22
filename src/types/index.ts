// User types
export type UserRole = 'manager' | 'agent';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

// RFQ Status types
export type RFQStatus =
  | 'new'
  | 'claimed'
  | 'pricing_requested'
  | 'prices_received'
  | 'quote_building'
  | 'quote_sent'
  | 'negotiation'
  | 'approved'
  | 'payment_pending'
  | 'paid'
  | 'ordered'
  | 'completed'
  | 'lost';

export interface StatusConfig {
  id: RFQStatus;
  label: string;
  color: string;
  order: number;
}

// Priority types
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

// Client types
export interface Client {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Supplier types
export interface Supplier {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  address?: string;
  specialties?: string[];
  rating?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// RFQ Item types
export interface RFQItem {
  id: string;
  rfqId: string;
  name: string;
  description?: string;
  specifications?: string;
  quantity: number;
  unit: string;
  targetPrice?: number;
  notes?: string;
}

// Supplier Quote types
export interface SupplierQuote {
  id: string;
  rfqId: string;
  supplierId: string;
  supplierName: string;
  items: SupplierQuoteItem[];
  currency: string;
  incoterms?: string;
  leadTime?: string;
  validUntil?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SupplierQuoteItem {
  itemId: string;
  itemName: string;
  unitPrice: number;
  moq?: number;
  notes?: string;
}

// Task types
export interface Task {
  id: string;
  rfqId: string;
  title: string;
  description?: string;
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: Date;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Note types
export interface Note {
  id: string;
  rfqId: string;
  content: string;
  isInternal: boolean;
  authorId: string;
  authorName: string;
  createdAt: Date;
}

// File types
export interface RFQFile {
  id: string;
  rfqId: string;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
}

// Activity types
export type ActivityType =
  | 'created'
  | 'status_changed'
  | 'assigned'
  | 'claimed'
  | 'released'
  | 'item_added'
  | 'item_updated'
  | 'supplier_quote_added'
  | 'quote_sent'
  | 'task_added'
  | 'task_completed'
  | 'note_added'
  | 'file_uploaded'
  | 'payment_confirmed';

export interface Activity {
  id: string;
  rfqId: string;
  type: ActivityType;
  description: string;
  userId: string;
  userName: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

// Main RFQ type
export interface RFQ {
  id: string;
  title: string;
  referenceNumber: string;
  status: RFQStatus;
  sortOrder?: number;
  priority: Priority;
  
  // Client info
  clientId: string;
  clientName: string;
  clientEmail: string;
  deliveryAddress?: string;
  
  // Assignment
  ownerId?: string;
  ownerName?: string;
  
  // Dates
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Value
  estimatedValue?: number;
  finalValue?: number;
  currency: string;
  
  // Items
  items: RFQItem[];
  
  // Related data (optional - populated when needed)
  supplierQuotes?: SupplierQuote[];
  tasks?: Task[];
  notes?: Note[];
  files?: RFQFile[];
  activities?: Activity[];
  
  // Quote details
  quoteSentAt?: Date;
  quoteValidUntil?: Date;
  marginPercent?: number;
  includeVAT?: boolean;
  vatRate?: number;
  
  // Lost/Closed reason
  lostReason?: string;
  
  // Source email
  sourceEmail?: {
    from: string;
    subject: string;
    body: string;
    receivedAt: Date;
  };
}

// Email intake type
export interface EmailIntake {
  id: string;
  from: string;
  subject: string;
  body: string;
  attachments?: { name: string; url: string }[];
  receivedAt: Date;
  convertedToRfqId?: string;
  status: 'pending' | 'converted' | 'discarded';
}

// Dashboard stats
export interface DashboardStats {
  totalRfqs: number;
  byStatus: Record<RFQStatus, number>;
  overdueCount: number;
  unassignedCount: number;
  dueTomorrow: number;
  totalValue: number;
  myRfqs?: number;
  myOverdue?: number;
}

// Quote/Proforma for PDF
export interface QuoteDocument {
  rfq: RFQ;
  items: Array<{
    name: string;
    description?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  vatAmount?: number;
  vatRate?: number;
  total: number;
  currency: string;
  validUntil: Date;
  paymentTerms?: string;
  bankDetails?: string;
  notes?: string;
}
