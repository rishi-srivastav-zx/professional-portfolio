import axios, { type AxiosInstance } from "axios";
import { API_CONFIG } from "../config/api.config";
import { setupInterceptors } from "./interceptors";

const axiosClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  withCredentials: API_CONFIG.withCredentials,
  headers: {
    ...API_CONFIG.defaultHeaders,
  },
});

setupInterceptors(axiosClient);

export { axiosClient };
export default axiosClient;
