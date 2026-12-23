export type UserRole = "student" | "agent" | "landlord" | "admin";

export type ProfileVerification =
  | "not_submitted"
  | "pending"
  | "approved"
  | "rejected";

export type MyProfile = {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  role: UserRole | null;
  verification: ProfileVerification | null;
};

export type UpdatePhoneResponse = {
  phone: string | null;
};