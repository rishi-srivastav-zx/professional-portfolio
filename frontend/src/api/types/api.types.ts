export type UserRole = "ADMIN" | "USER";

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: true;
  message: string;
  user: AuthUser;
}

export interface CurrentUserResponse {
  success: true;
  user: AuthUser;
}

export interface LogoutResponse {
  success: true;
  message: string;
}

export interface ServerHealthResponse {
  success: true;
  message: string;
  service: "backend";
  status: "healthy";
  environment: string;
  timestamp: string;
  uptime: number;
}

export interface DatabaseHealthResponse {
  success: boolean;
  service: "database";
  status: "connected" | "disconnected";
  provider: string;
  message?: string;
  timestamp: string;
}

export interface ValidationFieldError {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  success?: false;
  message?: string;
  errors?: ValidationFieldError[];
  retryAfterSeconds?: number;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR"
  | "UNKNOWN_ERROR";
