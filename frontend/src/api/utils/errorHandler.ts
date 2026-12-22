import axios from "axios";
import type {
  ApiErrorCode,
  ApiErrorPayload,
  ValidationFieldError,
} from "../types/api.types";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly errors?: ValidationFieldError[];
  public readonly retryAfterSeconds?: number;
  public readonly isNetworkError: boolean;
  public readonly isTimeoutError: boolean;

  constructor(options: {
    message: string;
    status: number;
    code: ApiErrorCode;
    errors?: ValidationFieldError[];
    retryAfterSeconds?: number;
    isNetworkError?: boolean;
    isTimeoutError?: boolean;
  }) {
    super(options.message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code;
    this.errors = options.errors;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeoutError = options.isTimeoutError ?? false;
  }
}

function mapStatusToCode(status: number): ApiErrorCode {
  if (status === 400 || status === 422) return "VALIDATION_ERROR";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "SERVER_ERROR";
  return "UNKNOWN_ERROR";
}

function getDefaultMessageForCode(code: ApiErrorCode): string {
  switch (code) {
    case "VALIDATION_ERROR":
      return "Please check your input and try again.";
    case "UNAUTHORIZED":
      return "Authentication required. Please sign in.";
    case "FORBIDDEN":
      return "You do not have permission to perform this action.";
    case "NOT_FOUND":
      return "The requested resource was not found.";
    case "RATE_LIMITED":
      return "Too many requests. Please wait and try again.";
    case "SERVER_ERROR":
      return "Something went wrong on the server. Please try again later.";
    case "TIMEOUT_ERROR":
      return "The request timed out. Please try again.";
    case "NETWORK_ERROR":
      return "Unable to reach the server. Please check your connection.";
    default:
      return "An unexpected error occurred.";
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

export function parseApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiClientError({
        message: getDefaultMessageForCode("TIMEOUT_ERROR"),
        status: 0,
        code: "TIMEOUT_ERROR",
        isTimeoutError: true,
      });
    }

    if (!error.response) {
      return new ApiClientError({
        message: getDefaultMessageForCode("NETWORK_ERROR"),
        status: 0,
        code: "NETWORK_ERROR",
        isNetworkError: true,
      });
    }

    const { status, data } = error.response;
    const code = mapStatusToCode(status);
    const serverMessage =
      typeof data?.message === "string" && data.message.trim().length > 0
        ? data.message
        : getDefaultMessageForCode(code);

    return new ApiClientError({
      message: serverMessage,
      status,
      code,
      errors: Array.isArray(data?.errors) ? data.errors : undefined,
      retryAfterSeconds:
        typeof data?.retryAfterSeconds === "number"
          ? data.retryAfterSeconds
          : undefined,
    });
  }

  if (error instanceof Error) {
    return new ApiClientError({
      message: error.message || getDefaultMessageForCode("UNKNOWN_ERROR"),
      status: 0,
      code: "UNKNOWN_ERROR",
    });
  }

  return new ApiClientError({
    message: getDefaultMessageForCode("UNKNOWN_ERROR"),
    status: 0,
    code: "UNKNOWN_ERROR",
  });
}

export function getErrorMessage(error: unknown): string {
  return parseApiError(error).message;
}
