
export type UserRole = "attendee" | "organizer";

export interface AuthUser {
  id: number;
  role: UserRole;
}