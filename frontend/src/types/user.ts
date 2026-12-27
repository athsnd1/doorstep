export type AdminUser = {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: "student" | "agent" | "landlord" | "admin" | null;
  verificationStatus: "not_required" | "pending" | "approved" | "rejected";
  isSuspended: boolean;
  listingCount: number;
};