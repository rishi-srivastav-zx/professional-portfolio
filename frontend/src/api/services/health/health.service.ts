import apiClient from "../../client/axiosClient";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";
import type {
  DatabaseHealthResponse,
  ServerHealthResponse,
} from "../../types/api.types";

export async function getServerHealth(): Promise<ServerHealthResponse> {
  const response = await apiClient.get<ServerHealthResponse>(
    API_ENDPOINTS.HEALTH.SERVER,
  );
  return response.data;
}

export async function getDatabaseHealth(): Promise<DatabaseHealthResponse> {
  const response = await apiClient.get<DatabaseHealthResponse>(
    API_ENDPOINTS.HEALTH.DATABASE,
  );
  return response.data;
}
