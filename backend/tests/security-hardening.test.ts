import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import express from "express";
import { requireAdmin } from "../src/middlewares/role.middleware.js";
import { errorHandler } from "../src/middlewares/error.middleware.js";
import {
  chatRequestSchema,
  submitLeadPhoneSchema,
} from "../src/validators/ai.validator.js";
import { getContacts, removeContact, toggleContactRead } from "../src/controllers/contact.controller.js";

describe("Backend Security Hardening (P0/P1 Remediation)", () => {
  it("1. requireAdmin blocks authenticated non-admin USER role with 403", async () => {
    const app = express();
    app.use((req, _res, next) => {
      req.user = {
        id: "user-1",
        email: "user@example.com",
        name: "Regular User",
        role: "USER",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      next();
    });
    app.get("/admin-only", requireAdmin, (_req, res) => {
      res.status(200).json({ ok: true });
    });

    const server = http.createServer(app);
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const { port } = server.address() as AddressInfo;

    try {
      const res = await fetch(`http://127.0.0.1:${port}/admin-only`);
      assert.equal(res.status, 403);
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });

  it("2. Rejects weak sessionIds shorter than 16 chars", () => {
    assert.equal(
      chatRequestSchema.safeParse({ message: "hi", sessionId: "12345678" }).success,
      false,
    );
    assert.equal(
      chatRequestSchema.safeParse({
        message: "hi",
        sessionId: "visitor-1234567890-abcdef",
      }).success,
      true,
    );
    assert.equal(
      submitLeadPhoneSchema.safeParse({
        sessionId: "short",
        countryCode: "+91",
        phone: "9876543210",
        consent: true,
      }).success,
      false,
    );
  });

  it("3. Rejects non-UUID IDs on contact read/delete endpoints with 400", async () => {
    const app = express();
    app.use(express.json());
    app.get("/contacts", getContacts);
    app.patch("/contacts/:id/read", toggleContactRead);
    app.delete("/contacts/:id", removeContact);
    app.use(errorHandler);

    const server = http.createServer(app);
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    const { port } = server.address() as AddressInfo;

    try {
      const patchRes = await fetch(`http://127.0.0.1:${port}/contacts/not-a-uuid/read`, {
        method: "PATCH",
      });
      assert.equal(patchRes.status, 400);

      const delRes = await fetch(`http://127.0.0.1:${port}/contacts/12345`, {
        method: "DELETE",
      });
      assert.equal(delRes.status, 400);
    } finally {
      await new Promise<void>((r) => server.close(() => r()));
    }
  });
});
