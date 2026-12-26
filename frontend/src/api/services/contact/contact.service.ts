import { axiosClient } from "../../client/axiosClient";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";

export interface ContactLead {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactLeadsResponse {
  items: ContactLead[];
  unreadCount: number;
}

export const contactService = {
  async list(): Promise<ContactLeadsResponse> {
    const { data } = await axiosClient.get<{
      success: boolean;
      items: ContactLead[];
      unreadCount: number;
    }>(API_ENDPOINTS.CONTACT.BASE);
    return { items: data.items, unreadCount: data.unreadCount };
  },

  async toggleRead(id: string): Promise<ContactLead> {
    const { data } = await axiosClient.patch<{
      success: boolean;
      data: ContactLead;
    }>(`${API_ENDPOINTS.CONTACT.BASE}/${id}/read`);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`${API_ENDPOINTS.CONTACT.BASE}/${id}`);
  },
};
