import { prisma } from "../config/database.js";
import { AppError } from "../utils/appError.js";
import type {
  CreateContactMessageInput,
  CreatePaymentLeadInput,
} from "../validators/contact.validator.js";

export const PAYMENT_LEAD_PREFIX = "[PAYMENT LEAD]";

export async function createContactMessage(input: CreateContactMessageInput) {
  return prisma.contactMessage.create({
    data: {
      name: input.name,
      email: input.email,
      message: input.message,
    },
  });
}

export async function createPaymentLead(input: CreatePaymentLeadInput) {
  const roundedAmount = Math.round(input.amount);
  const details = [
    `${PAYMENT_LEAD_PREFIX} Buy Me a Coffee UPI payment verification`,
    `Amount: ₹${roundedAmount}`,
    `Phone: ${input.phone}`,
  ];
  if (input.upiId) {
    details.push(`UPI ID: ${input.upiId}`);
  }

  return prisma.contactMessage.create({
    data: {
      name: input.name,
      email: input.phone,
      message: details.join(" | "),
    },
  });
}

export async function listContactMessages(options?: { page?: number; limit?: number }) {
  const page = Math.max(1, options?.page ?? 1);
  const limit = Math.min(100, Math.max(1, options?.limit ?? 50));
  const skip = (page - 1) * limit;

  const [items, total, unreadCount] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);
  return {
    items,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function markContactMessageRead(id: string) {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Contact message not found.", 404);
  }
  return prisma.contactMessage.update({
    where: { id },
    data: { isRead: !existing.isRead },
  });
}

export async function deleteContactMessage(id: string) {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Contact message not found.", 404);
  }
  await prisma.contactMessage.delete({ where: { id } });
}
