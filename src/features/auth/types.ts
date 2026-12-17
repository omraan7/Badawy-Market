import type { Uuid } from "@/types/api";

export interface AdminIdentity {
  id: Uuid;
  email: string;
}
// The backend also returns `token` in these responses, but it is stored in an httpOnly cookie.
// The frontend never reads or keeps it.
export interface AuthResult {
  admin: AdminIdentity;
}
export interface MessageResult {
  message: string;
}
