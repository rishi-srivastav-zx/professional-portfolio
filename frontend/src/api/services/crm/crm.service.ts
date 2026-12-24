import type {
  ExperienceItem,
  NavigationContent,
  ProjectItem,
  ServiceItem,
  TestimonialItem,
} from "@/types/cms";
import { axiosClient } from "../../client/axiosClient";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";

export interface CrmBootstrapResponse {
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  navigation: NavigationContent | null;
}

export const crmService = {
  async bootstrap(): Promise<CrmBootstrapResponse> {
    const { data } = await axiosClient.get<{ success: boolean; data: CrmBootstrapResponse }>(
      API_ENDPOINTS.CRM.BOOTSTRAP,
    );
    return data.data;
  },

  // Projects
  async getPublicProjects(): Promise<ProjectItem[]> {
    const { data } = await axiosClient.get<{ success: boolean; items: ProjectItem[] }>(
      API_ENDPOINTS.CRM.PUBLIC_PROJECTS,
    );
    return data.items;
  },
  async createProject(payload: Omit<ProjectItem, "id" | "updatedAt">): Promise<ProjectItem> {
    const { data } = await axiosClient.post<{ success: boolean; data: ProjectItem }>(
      API_ENDPOINTS.CRM.PROJECTS,
      payload,
    );
    return data.data;
  },
  async updateProject(id: string, payload: Partial<Omit<ProjectItem, "id" | "updatedAt">>): Promise<ProjectItem> {
    const { data } = await axiosClient.patch<{ success: boolean; data: ProjectItem }>(
      `${API_ENDPOINTS.CRM.PROJECTS}/${id}`,
      payload,
    );
    return data.data;
  },
  async deleteProject(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CRM.PROJECTS}/${id}`);
  },

  // Experiences
  async getPublicExperiences(): Promise<ExperienceItem[]> {
    const { data } = await axiosClient.get<{ success: boolean; items: ExperienceItem[] }>(
      API_ENDPOINTS.CRM.PUBLIC_EXPERIENCES,
    );
    return data.items;
  },
  async createExperience(payload: Omit<ExperienceItem, "id" | "updatedAt">): Promise<ExperienceItem> {
    const { data } = await axiosClient.post<{ success: boolean; data: ExperienceItem }>(
      API_ENDPOINTS.CRM.EXPERIENCES,
      payload,
    );
    return data.data;
  },
  async updateExperience(id: string, payload: Partial<Omit<ExperienceItem, "id" | "updatedAt">>): Promise<ExperienceItem> {
    const { data } = await axiosClient.patch<{ success: boolean; data: ExperienceItem }>(
      `${API_ENDPOINTS.CRM.EXPERIENCES}/${id}`,
      payload,
    );
    return data.data;
  },
  async deleteExperience(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CRM.EXPERIENCES}/${id}`);
  },

  // Services
  async getPublicServices(): Promise<ServiceItem[]> {
    const { data } = await axiosClient.get<{ success: boolean; items: ServiceItem[] }>(
      API_ENDPOINTS.CRM.PUBLIC_SERVICES,
    );
    return data.items;
  },
  async createService(payload: Omit<ServiceItem, "id" | "updatedAt">): Promise<ServiceItem> {
    const { data } = await axiosClient.post<{ success: boolean; data: ServiceItem }>(
      API_ENDPOINTS.CRM.SERVICES,
      payload,
    );
    return data.data;
  },
  async updateService(id: string, payload: Partial<Omit<ServiceItem, "id" | "updatedAt">>): Promise<ServiceItem> {
    const { data } = await axiosClient.patch<{ success: boolean; data: ServiceItem }>(
      `${API_ENDPOINTS.CRM.SERVICES}/${id}`,
      payload,
    );
    return data.data;
  },
  async deleteService(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CRM.SERVICES}/${id}`);
  },

  // Testimonials
  async getPublicTestimonials(): Promise<TestimonialItem[]> {
    const { data } = await axiosClient.get<{ success: boolean; items: TestimonialItem[] }>(
      API_ENDPOINTS.CRM.PUBLIC_TESTIMONIALS,
    );
    return data.items;
  },
  async createTestimonial(payload: Omit<TestimonialItem, "id" | "updatedAt">): Promise<TestimonialItem> {
    const { data } = await axiosClient.post<{ success: boolean; data: TestimonialItem }>(
      API_ENDPOINTS.CRM.TESTIMONIALS,
      payload,
    );
    return data.data;
  },
  async updateTestimonial(id: string, payload: Partial<Omit<TestimonialItem, "id" | "updatedAt">>): Promise<TestimonialItem> {
    const { data } = await axiosClient.patch<{ success: boolean; data: TestimonialItem }>(
      `${API_ENDPOINTS.CRM.TESTIMONIALS}/${id}`,
      payload,
    );
    return data.data;
  },
  async deleteTestimonial(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CRM.TESTIMONIALS}/${id}`);
  },

  // Navigation & Footer
  async saveNavigation(payload: Omit<NavigationContent, "updatedAt">): Promise<NavigationContent> {
    const { data } = await axiosClient.put<{ success: boolean; data: NavigationContent }>(
      API_ENDPOINTS.CRM.NAVIGATION,
      payload,
    );
    return data.data;
  },
};
