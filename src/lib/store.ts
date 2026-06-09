import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Inquiry,
  EventBooking,
  Transaction,
  Invoice,
  Staff,
  Shift,
  Vendor,
  VenueSpace,
  ViewerRole,
  PipelineStage,
  ActivityLogEntry,
  ResourceStatus,
  BookingStatus,
  EventType,
  LeadSource,
} from "./types";
import {
  STAFF,
  SPACES,
  VENDORS,
  INQUIRIES,
  EVENTS,
  TRANSACTIONS,
  INVOICES,
  SHIFTS,
  CURRENT_STAFF_ID,
} from "@/data/seed";

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

function freshData() {
  return {
    inquiries: clone(INQUIRIES),
    events: clone(EVENTS),
    transactions: clone(TRANSACTIONS),
    invoices: clone(INVOICES),
    staff: clone(STAFF),
    shifts: clone(SHIFTS),
    vendors: clone(VENDORS),
    spaces: clone(SPACES),
  };
}

export interface NewInquiryInput {
  name: string;
  email: string;
  phone: string;
  eventType: EventType;
  desiredDate: string | null;
  flexibleDates: boolean;
  guestCount: number;
  budget?: number;
  message: string;
  source?: LeadSource;
}

interface StoreState {
  // data
  inquiries: Inquiry[];
  events: EventBooking[];
  transactions: Transaction[];
  invoices: Invoice[];
  staff: Staff[];
  shifts: Shift[];
  vendors: Vendor[];
  spaces: VenueSpace[];

  // session
  role: ViewerRole;
  currentStaffId: string;

  // session actions
  setRole: (r: ViewerRole) => void;
  setCurrentStaff: (id: string) => void;

  // inquiry actions
  addInquiry: (input: NewInquiryInput) => string;
  setInquiryStage: (id: string, stage: PipelineStage) => void;
  addActivity: (id: string, entry: Omit<ActivityLogEntry, "id">) => void;
  setCallback: (id: string, iso: string | null) => void;
  setOwner: (id: string, staffId: string) => void;

  // event actions
  setResourceStatus: (eventId: string, resourceId: string, status: ResourceStatus) => void;
  setResourceVendor: (eventId: string, resourceId: string, vendor: string) => void;
  toggleResourceStaff: (eventId: string, resourceId: string, staffId: string) => void;
  toggleChecklist: (eventId: string, itemId: string) => void;
  addChecklistItem: (eventId: string, text: string) => void;
  toggleEventStaff: (eventId: string, staffId: string) => void;
  setEventStatus: (eventId: string, status: BookingStatus) => void;

  // scheduling
  addShift: (shift: Omit<Shift, "id">) => void;
  removeShift: (shiftId: string) => void;

  // misc
  resetDemo: () => void;
}

const nowISO = () => new Date().toISOString().slice(0, 19);

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...freshData(),
      role: "manager",
      currentStaffId: CURRENT_STAFF_ID,

      setRole: (role) => set({ role }),
      setCurrentStaff: (currentStaffId) => set({ currentStaffId }),

      addInquiry: (input) => {
        const id = `inq-${Date.now()}`;
        const inquiry: Inquiry = {
          id,
          name: input.name,
          email: input.email,
          phone: input.phone,
          eventType: input.eventType,
          desiredDate: input.desiredDate,
          flexibleDates: input.flexibleDates,
          guestCount: input.guestCount,
          budget: input.budget,
          message: input.message,
          stage: "new",
          source: input.source ?? "Website",
          createdAt: nowISO(),
          callbackAt: null,
          estValue: input.budget ?? input.guestCount * 150,
          activity: [
            {
              id: `a-${Date.now()}`,
              at: nowISO(),
              who: "System",
              kind: "system",
              text: "Inquiry submitted via website booking form.",
            },
          ],
        };
        set({ inquiries: [inquiry, ...get().inquiries] });
        return id;
      },

      setInquiryStage: (id, stage) =>
        set((s) => ({
          inquiries: s.inquiries.map((q) =>
            q.id === id
              ? {
                  ...q,
                  stage,
                  activity: [
                    ...q.activity,
                    {
                      id: `a-${Date.now()}`,
                      at: nowISO(),
                      who: staffName(s.staff, s.currentStaffId),
                      kind: "stage",
                      text: `Moved to "${stageLabel(stage)}".`,
                    },
                  ],
                }
              : q,
          ),
        })),

      addActivity: (id, entry) =>
        set((s) => ({
          inquiries: s.inquiries.map((q) =>
            q.id === id
              ? { ...q, activity: [...q.activity, { ...entry, id: `a-${Date.now()}` }] }
              : q,
          ),
        })),

      setCallback: (id, iso) =>
        set((s) => ({
          inquiries: s.inquiries.map((q) => (q.id === id ? { ...q, callbackAt: iso } : q)),
        })),

      setOwner: (id, staffId) =>
        set((s) => ({
          inquiries: s.inquiries.map((q) => (q.id === id ? { ...q, owner: staffId } : q)),
        })),

      setResourceStatus: (eventId, resourceId, status) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? { ...e, resources: e.resources.map((r) => (r.id === resourceId ? { ...r, status } : r)) }
              : e,
          ),
        })),

      setResourceVendor: (eventId, resourceId, vendor) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? { ...e, resources: e.resources.map((r) => (r.id === resourceId ? { ...r, vendor } : r)) }
              : e,
          ),
        })),

      toggleResourceStaff: (eventId, resourceId, staffId) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  resources: e.resources.map((r) =>
                    r.id === resourceId
                      ? {
                          ...r,
                          staffIds: r.staffIds.includes(staffId)
                            ? r.staffIds.filter((x) => x !== staffId)
                            : [...r.staffIds, staffId],
                        }
                      : r,
                  ),
                }
              : e,
          ),
        })),

      toggleChecklist: (eventId, itemId) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? { ...e, checklist: e.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)) }
              : e,
          ),
        })),

      addChecklistItem: (eventId, text) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? { ...e, checklist: [...e.checklist, { id: `c-${Date.now()}`, text, done: false }] }
              : e,
          ),
        })),

      toggleEventStaff: (eventId, staffId) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === eventId
              ? {
                  ...e,
                  staffIds: e.staffIds.includes(staffId)
                    ? e.staffIds.filter((x) => x !== staffId)
                    : [...e.staffIds, staffId],
                }
              : e,
          ),
        })),

      setEventStatus: (eventId, status) =>
        set((s) => ({ events: s.events.map((e) => (e.id === eventId ? { ...e, status } : e)) })),

      addShift: (shift) =>
        set((s) => ({ shifts: [...s.shifts, { ...shift, id: `sh-${Date.now()}` }] })),

      removeShift: (shiftId) => set((s) => ({ shifts: s.shifts.filter((x) => x.id !== shiftId) })),

      resetDemo: () => set({ ...freshData() }),
    }),
    {
      name: "rustic-roots-demo",
      version: 3,
      // Only persist data + session, never the action functions.
      partialize: (s) => ({
        inquiries: s.inquiries,
        events: s.events,
        transactions: s.transactions,
        invoices: s.invoices,
        staff: s.staff,
        shifts: s.shifts,
        vendors: s.vendors,
        spaces: s.spaces,
        role: s.role,
        currentStaffId: s.currentStaffId,
      }),
      // On version mismatch, discard old persisted data and rehydrate from seed.
      migrate: () => undefined as unknown as StoreState,
    },
  ),
);

// ----- small helpers used inside reducers -----
function staffName(staff: Staff[], id: string) {
  return staff.find((s) => s.id === id)?.name ?? "Staff";
}
function stageLabel(stage: PipelineStage) {
  const map: Record<PipelineStage, string> = {
    new: "New Inquiry",
    contacted: "Contacted",
    tour: "Tour Scheduled",
    proposal: "Proposal Sent",
    booked: "Booked",
    lost: "Lost / Passed",
  };
  return map[stage];
}

// ----- selector-style helpers (used in components) -----
export const useStaffById = (id?: string) =>
  useStore((s) => (id ? s.staff.find((x) => x.id === id) : undefined));
