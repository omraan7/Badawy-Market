import { api } from "@/lib/api";
import type { AdminIdentity, AuthResult, MessageResult } from "./types";

// The login cookie is set by the backend (httpOnly). These calls just trigger it.
export const login = (email: string, password: string) => api<AuthResult>("/admin/auth/login", { method: "POST", body: { email, password } });
export const logout = () => api<MessageResult>("/admin/auth/logout", { method: "POST" });
export const getMe = (cookie?: string) => api<AdminIdentity>("/admin/auth/me", { cookie });

export const forgotPassword = (email: string) => api<MessageResult>("/admin/auth/forgot-password", { method: "POST", body: { email } });
export const resetPassword = (email: string, otp: string, newPassword: string) =>
  api<MessageResult>("/admin/auth/reset-password", { method: "POST", body: { email, otp, newPassword } });

export const requestPasswordChange = () => api<MessageResult>("/admin/auth/change-password/request", { method: "POST" });
export const confirmPasswordChange = (otp: string, newPassword: string) =>
  api<AuthResult>("/admin/auth/change-password/confirm", { method: "POST", body: { otp, newPassword } });
export const requestEmailChange = (newEmail: string) =>
  api<MessageResult>("/admin/auth/change-email/request", { method: "POST", body: { newEmail } });
export const confirmEmailChange = (otp: string) => api<AuthResult>("/admin/auth/change-email/confirm", { method: "POST", body: { otp } });
