import apiClient from "../../client/axiosClient";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";
import type {
  CurrentUserResponse,
  LoginCredentials,
  LoginResponse,
  LogoutResponse,
} from "../../types/api.types";
import { normalizeEmail } from "../../utils/requestHelpers";

export async function login(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>(
    API_ENDPOINTS.AUTH.LOGIN,
    {
      email: normalizeEmail(credentials.email),
      password: credentials.password,
    },
  );
  return response.data;
}

export async function getCurrentUser(): Promise<CurrentUserResponse> {
  const response = await apiClient.get<CurrentUserResponse>(
    API_ENDPOINTS.AUTH.ME,
  );
  return response.data;
}

export async function logout(): Promise<LogoutResponse> {
  const response = await apiClient.post<LogoutResponse>(
    API_ENDPOINTS.AUTH.LOGOUT,
  );
  return response.data;
}
