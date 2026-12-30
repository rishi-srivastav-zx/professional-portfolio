import { z } from "zod";

export const createContactMessageSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .max(160, "Email is too long"),
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message must be under 2000 characters"),
});

export type CreateContactMessageInput = z.infer<typeof createContactMessageSchema>;

export const createPaymentLeadSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  phone: z
    .string({ required_error: "Mobile number is required" })
    .trim()
    .min(10, "Please enter a valid mobile number")
    .max(20, "Mobile number is too long")
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Please enter a valid mobile number (10–15 digits)" },
    ),
  amount: z
    .number({ required_error: "Amount is required" })
    .finite()
    .positive("Amount must be greater than zero")
    .max(1000000, "Amount is too large"),
  upiId: z.string().trim().max(120).optional(),
});

export type CreatePaymentLeadInput = z.infer<typeof createPaymentLeadSchema>;
