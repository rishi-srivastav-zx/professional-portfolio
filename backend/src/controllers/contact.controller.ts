import type { Request, Response } from "express";
import {
  createContactMessage,
  createPaymentLead,
  deleteContactMessage,
  listContactMessages,
  markContactMessageRead,
} from "../services/contact.service.js";
import { z } from "zod";
import { AppError } from "../utils/appError.js";
import {
  createContactMessageSchema,
  createPaymentLeadSchema,
} from "../validators/contact.validator.js";

const uuidSchema = z.string().uuid("Invalid message ID format.");

function extractId(req: Request): string {
  const raw = req.params.id;
  const id = Array.isArray(raw) ? raw[0] : raw;
  const parsed = uuidSchema.safeParse(id);
  if (!parsed.success) {
    throw new AppError("Invalid message ID format.", 400);
  }
  return parsed.data;
}

export async function submitContact(req: Request, res: Response): Promise<void> {
  const input = createContactMessageSchema.parse(req.body);
  const saved = await createContactMessage(input);
  res.status(201).json({
    success: true,
    message: "Message sent successfully!",
    data: { id: saved.id, createdAt: saved.createdAt },
  });
}

export async function submitPaymentLead(req: Request, res: Response): Promise<void> {
  const input = createPaymentLeadSchema.parse(req.body);
  const saved = await createPaymentLead(input);
  res.status(201).json({
    success: true,
    message: "Payment verification submitted successfully!",
    data: { id: saved.id, createdAt: saved.createdAt },
  });
}

export async function getContacts(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const result = await listContactMessages({ page, limit });
  res.status(200).json({ success: true, ...result });
}

export async function toggleContactRead(req: Request, res: Response): Promise<void> {
  const updated = await markContactMessageRead(extractId(req));
  res.status(200).json({ success: true, data: updated });
}

export async function removeContact(req: Request, res: Response): Promise<void> {
  await deleteContactMessage(extractId(req));
  res.status(200).json({ success: true, message: "Message deleted." });
}
