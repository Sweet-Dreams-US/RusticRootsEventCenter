// ============================================================
//  RUSTIC ROOTS — DOMAIN MODEL
//  One coherent model powers both the public site and the
//  operations dashboard. An Inquiry (from the booking form)
//  becomes an EventBooking, which spawns ResourceAssignments
//  and Shifts across the Staff roster.
// ============================================================

export type ViewerRole = "admin" | "manager" | "staff";

// ---------- Booking pipeline ----------
export type PipelineStage =
  | "new"
  | "contacted"
  | "tour"
  | "proposal"
  | "booked"
  | "lost";

export const PIPELINE: { key: PipelineStage; label: string; accent: string }[] = [
  { key: "new", label: "New Inquiry", accent: "clay" },
  { key: "contacted", label: "Contacted", accent: "honey" },
  { key: "tour", label: "Tour Scheduled", accent: "gold" },
  { key: "proposal", label: "Proposal Sent", accent: "sage" },
  { key: "booked", label: "Booked", accent: "vine" },
  { key: "lost", label: "Lost / Passed", accent: "stone" },
];

export type EventType =
  | "Wedding"
  | "Corporate"
  | "Birthday"
  | "Anniversary"
  | "Reunion"
  | "Celebration of Life"
  | "Fundraiser"
  | "Other";

export type LeadSource =
  | "Website"
  | "Referral"
  | "Instagram"
  | "Facebook"
  | "The Knot"
  | "WeddingWire"
  | "Walk-in";

export interface ActivityLogEntry {
  id: string;
  at: string; // ISO datetime
  who: string;
  kind: "note" | "call" | "email" | "stage" | "tour" | "system";
  text: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventType: EventType;
  desiredDate: string | null; // YYYY-MM-DD
  flexibleDates: boolean;
  guestCount: number;
  budget?: number;
  message: string;
  stage: PipelineStage;
  source: LeadSource;
  createdAt: string; // ISO datetime
  callbackAt?: string | null; // ISO datetime
  owner?: string; // staff id
  estValue: number;
  activity: ActivityLogEntry[];
}

// ---------- Event resources ----------
export type ResourceCategory =
  | "Catering"
  | "Bar Service"
  | "Photo / Video"
  | "Floral & Decor"
  | "Music / DJ"
  | "Setup & Breakdown"
  | "Coordination"
  | "Transportation"
  | "Rentals";

export type ResourceStatus = "needed" | "assigned" | "confirmed";

export interface ResourceAssignment {
  id: string;
  category: ResourceCategory;
  label: string;
  status: ResourceStatus;
  vendor?: string; // vendor name or "In-house"
  staffIds: string[];
  cost: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  due?: string; // YYYY-MM-DD
}

export type BookingStatus = "tentative" | "confirmed" | "completed" | "cancelled";

export interface EventBooking {
  id: string;
  title: string;
  client: string;
  email: string;
  phone: string;
  eventType: EventType;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  guestCount: number;
  space: string; // VenueSpace id
  status: BookingStatus;
  contractValue: number;
  deposit: number;
  amountPaid: number;
  resources: ResourceAssignment[];
  checklist: ChecklistItem[];
  staffIds: string[];
  notes?: string;
  accent: string; // brand color key for calendar chips
}

// ---------- Staff & scheduling ----------
export type StaffRole =
  | "Owner"
  | "Venue Manager"
  | "Event Coordinator"
  | "Lead Server"
  | "Server"
  | "Bartender"
  | "AV Technician"
  | "Groundskeeper"
  | "Chef";

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  email: string;
  phone: string;
  payRate: number; // hourly
  hue: number; // 0-360 for avatar gradient
  skills: string[];
  active: boolean;
}

export type ShiftStatus = "scheduled" | "confirmed" | "completed";

export interface Shift {
  id: string;
  staffId: string;
  eventId?: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  role: string;
  status: ShiftStatus;
}

// ---------- Accounting ----------
export type TxnType = "income" | "expense";
export type TxnStatus = "paid" | "pending" | "overdue";

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TxnType;
  category: string;
  description: string;
  amount: number;
  eventId?: string;
  method?: "Card" | "ACH" | "Check" | "Cash";
  status: TxnStatus;
}

export type InvoiceStatus = "draft" | "sent" | "partial" | "paid" | "overdue";

export interface Invoice {
  id: string;
  number: string;
  client: string;
  eventId?: string;
  issued: string; // YYYY-MM-DD
  due: string; // YYYY-MM-DD
  total: number;
  paid: number;
  status: InvoiceStatus;
}

// ---------- Venue & partners ----------
export interface VenueSpace {
  id: string;
  name: string;
  kicker: string;
  capacity: number;
  description: string;
  features: string[];
  accent: string;
  image: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: ResourceCategory;
  contact: string;
  phone: string;
  rating: number; // 1-5
  preferred: boolean;
  notes?: string;
}

// Availability for the public calendar
export type DayStatus = "available" | "held" | "booked" | "closed";
