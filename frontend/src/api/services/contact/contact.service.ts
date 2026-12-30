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

export interface PaymentLeadPayload {
  name: string;
  phone: string;
  amount: number;
  upiId?: string;
}

export const PAYMENT_LEAD_PREFIX = "[PAYMENT LEAD]";

export function isPaymentLead(lead: Pick<ContactLead, "message">): boolean {
  return lead.message.trimStart().startsWith(PAYMENT_LEAD_PREFIX);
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

  async submitPaymentLead(payload: PaymentLeadPayload): Promise<void> {
    await axiosClient.post(API_ENDPOINTS.CONTACT.PAYMENT_LEAD, payload);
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
