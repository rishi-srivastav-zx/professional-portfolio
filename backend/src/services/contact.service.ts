import { prisma } from "../config/database.js";
import { AppError } from "../utils/appError.js";
import type { CreateContactMessageInput } from "../validators/contact.validator.js";

export async function createContactMessage(input: CreateContactMessageInput) {
  return prisma.contactMessage.create({
    data: {
      name: input.name,
      email: input.email,
      message: input.message,
    },
  });
}

export async function listContactMessages() {
  const [items, unreadCount] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);
  return { items, unreadCount };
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
