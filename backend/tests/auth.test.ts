import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/database.js";
import { env } from "../src/config/env.js";
import { signAccessToken } from "../src/utils/token.utils.js";

const TEST_PASSWORD = "StrongTestPassword!123";
const ACTIVE_USER = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "admin@example.com",
  name: "Test Admin",
  role: "ADMIN" as const,
  isActive: true,
  passwordHash: "",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const INACTIVE_USER = {
  ...ACTIVE_USER,
  id: "22222222-2222-4222-8222-222222222222",
  email: "inactive@example.com",
  isActive: false,
};

const originalFindUnique = prisma.user.findUnique.bind(prisma.user);
let server: Server;
let baseUrl: string;
let rateLimitedServer: Server;
let rateLimitedBaseUrl: string;
let shouldThrowDbError = false;

function extractCookieValue(
  setCookies: string[],
  name: string,
): string | undefined {
  for (const header of setCookies) {
    const [pair] = header.split(";");
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    if (pair.slice(0, eqIndex).trim() === name) {
      return pair.slice(eqIndex + 1).trim();
    }
  }
  return undefined;
}

function findSetCookieHeader(
  setCookies: string[],
  name: string,
): string | undefined {
  return setCookies.find((header) => header.trim().startsWith(`${name}=`));
}

before(async () => {
  const hash = await bcrypt.hash(TEST_PASSWORD, 10);
  ACTIVE_USER.passwordHash = hash;
  INACTIVE_USER.passwordHash = hash;

  // Stub Prisma findUnique so tests run cleanly without mutating the live database.
  (prisma.user as unknown as { findUnique: unknown }).findUnique = async (args: {
    where?: { email?: string; id?: string };
    select?: Record<string, boolean>;
  }) => {
    if (shouldThrowDbError) {
      throw new Error(
        "Database connection lost: postgres://secret:pass@host/db",
      );
    }

    const email = args?.where?.email;
    const id = args?.where?.id;

    let match: typeof ACTIVE_USER | null = null;
    if (email === ACTIVE_USER.email || id === ACTIVE_USER.id) {
      match = ACTIVE_USER;
    } else if (email === INACTIVE_USER.email || id === INACTIVE_USER.id) {
      match = INACTIVE_USER;
    }

    if (!match) {
      return null;
    }

    if (!args.select) {
      return match;
    }

    const selected: Record<string, unknown> = {};
    for (const [key, include] of Object.entries(args.select)) {
      if (include && key in match) {
        selected[key] = match[key as keyof typeof match];
      }
    }
    return selected;
  };

  const app = createApp({
    authRateLimiterOptions: { windowMs: 60_000, max: 50 },
  });
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;

  const rateLimitedApp = createApp({
    authRateLimiterOptions: { windowMs: 60_000, max: 3 },
  });
  rateLimitedServer = rateLimitedApp.listen(0);
  await new Promise<void>((resolve) =>
    rateLimitedServer.once("listening", resolve),
  );
  const rlAddr = rateLimitedServer.address() as AddressInfo;
  rateLimitedBaseUrl = `http://127.0.0.1:${rlAddr.port}`;
});

after(async () => {
  (prisma.user as unknown as { findUnique: unknown }).findUnique =
    originalFindUnique;
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await new Promise<void>((resolve) =>
    rateLimitedServer.close(() => resolve()),
  );
});

describe("Login Authentication System", () => {
  let validAuthCookie = "";
  let validCsrfCookie = "";

  it("1 & 13. Login with valid credentials (normalized email) sets secure HTTP-only cookie and CSRF cookie", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "  ADMIN@Example.com  ",
        password: TEST_PASSWORD,
      }),
    });

    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      success: boolean;
      message: string;
      user: Record<string, unknown>;
      token?: unknown;
      accessToken?: unknown;
    };

    assert.equal(body.success, true);
    assert.equal(body.user.email, ACTIVE_USER.email);
    assert.equal("passwordHash" in body.user, false);
    assert.equal("password" in body.user, false);
    assert.equal(body.token, undefined);
    assert.equal(body.accessToken, undefined);

    const setCookies = res.headers.getSetCookie();
    const authHeader = findSetCookieHeader(setCookies, env.COOKIE_NAME);
    const csrfHeader = findSetCookieHeader(setCookies, env.CSRF_COOKIE_NAME);

    assert.ok(authHeader, "Expected auth Set-Cookie header");
    assert.ok(csrfHeader, "Expected CSRF Set-Cookie header");
    assert.match(authHeader, /HttpOnly/i);
    assert.match(authHeader, new RegExp(`SameSite=${env.COOKIE_SAME_SITE}`, "i"));
    assert.match(authHeader, new RegExp(`Path=${env.COOKIE_PATH}`, "i"));
    assert.match(authHeader, /Max-Age=\d+/i);
    assert.doesNotMatch(csrfHeader, /HttpOnly/i);

    const authToken = extractCookieValue(setCookies, env.COOKIE_NAME);
    const csrfToken = extractCookieValue(setCookies, env.CSRF_COOKIE_NAME);
    assert.ok(authToken);
    assert.ok(csrfToken);

    validAuthCookie = `${env.COOKIE_NAME}=${authToken}`;
    validCsrfCookie = csrfToken;
  });

  it("2. Login with incorrect password returns 401 generic error", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: ACTIVE_USER.email,
        password: "WrongPassword!999",
      }),
    });

    assert.equal(res.status, 401);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid email or password");
  });

  it("3. Login with unregistered email returns identical 401 message (no enumeration)", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "nobody@example.com",
        password: TEST_PASSWORD,
      }),
    });

    assert.equal(res.status, 401);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid email or password");
  });

  it("4. Login with missing fields returns 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as {
      success: boolean;
      errors: Array<{ field: string; message: string }>;
    };
    assert.equal(body.success, false);
    assert.ok(Array.isArray(body.errors) && body.errors.length >= 2);
  });

  it("5. Login with invalid email format returns 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "not-an-email",
        password: TEST_PASSWORD,
      }),
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation failed");
  });

  it("6. Login with inactive user returns identical 401 error", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: INACTIVE_USER.email,
        password: TEST_PASSWORD,
      }),
    });

    assert.equal(res.status, 401);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
    assert.equal(body.message, "Invalid email or password");
  });

  it("7. Access protected API without token returns 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(res.status, 401);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
  });

  it("8. Access protected API with invalid token returns 401", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Cookie: `${env.COOKIE_NAME}=not.a.valid.jwt`,
      },
    });
    assert.equal(res.status, 401);
  });

  it("9. Access protected API with expired token returns 401", async () => {
    const expiredToken = jwt.sign(
      { sub: ACTIVE_USER.id, role: ACTIVE_USER.role, type: "access" },
      env.JWT_ACCESS_SECRET,
      { algorithm: "HS256", expiresIn: -10 },
    );

    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Cookie: `${env.COOKIE_NAME}=${expiredToken}`,
      },
    });
    assert.equal(res.status, 401);
  });

  it("10. Access protected API with valid token returns 200 safe user", async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Cookie: validAuthCookie,
      },
    });

    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      success: boolean;
      user: Record<string, unknown>;
    };
    assert.equal(body.success, true);
    assert.equal(body.user.id, ACTIVE_USER.id);
    assert.equal(body.user.email, ACTIVE_USER.email);
    assert.equal("passwordHash" in body.user, false);
  });

  it("10b. Access protected API with valid token for inactive user returns 401", async () => {
    const inactiveToken = signAccessToken({
      userId: INACTIVE_USER.id,
      role: INACTIVE_USER.role,
    });

    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Cookie: `${env.COOKIE_NAME}=${inactiveToken}`,
      },
    });
    assert.equal(res.status, 401);
  });

  it("11. Logout with valid CSRF token clears auth and CSRF cookies", async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `${validAuthCookie}; ${env.CSRF_COOKIE_NAME}=${validCsrfCookie}`,
        "X-CSRF-Token": validCsrfCookie,
        Origin: env.ALLOWED_ORIGINS[0],
      },
    });

    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, true);

    const setCookies = res.headers.getSetCookie();
    const authHeader = findSetCookieHeader(setCookies, env.COOKIE_NAME);
    const csrfHeader = findSetCookieHeader(setCookies, env.CSRF_COOKIE_NAME);
    assert.ok(authHeader && authHeader.includes("Expires="));
    assert.ok(csrfHeader && csrfHeader.includes("Expires="));
    assert.match(authHeader, /HttpOnly/i);
    assert.match(authHeader, new RegExp(`Path=${env.COOKIE_PATH}`, "i"));
  });

  it("12. Exceed login rate limit returns 429 with Retry-After header", async () => {
    for (let i = 0; i < 3; i += 1) {
      const res = await fetch(`${rateLimitedBaseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: ACTIVE_USER.email,
          password: "WrongPassword!999",
        }),
      });
      assert.equal(res.status, 401);
    }

    const blockedRes = await fetch(`${rateLimitedBaseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: ACTIVE_USER.email,
        password: "WrongPassword!999",
      }),
    });

    assert.equal(blockedRes.status, 429);
    assert.ok(blockedRes.headers.get("retry-after"));
    const body = (await blockedRes.json()) as {
      success: boolean;
      retryAfterSeconds: number;
    };
    assert.equal(body.success, false);
    assert.ok(body.retryAfterSeconds >= 1);
  });

  it("14a. CSRF protection blocks logout without or with mismatched X-CSRF-Token", async () => {
    const missingTokenRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `${validAuthCookie}; ${env.CSRF_COOKIE_NAME}=${validCsrfCookie}`,
      },
    });
    assert.equal(missingTokenRes.status, 403);

    const wrongTokenRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: `${validAuthCookie}; ${env.CSRF_COOKIE_NAME}=${validCsrfCookie}`,
        "X-CSRF-Token": "wrong-csrf-token",
      },
    });
    assert.equal(wrongTokenRes.status, 403);
  });

  it("14b. Origin & CORS protection allows configured origin with credentials and rejects untrusted origins", async () => {
    const allowedOrigin = env.ALLOWED_ORIGINS[0];

    const allowedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Origin: allowedOrigin },
    });
    assert.equal(
      allowedRes.headers.get("access-control-allow-origin"),
      allowedOrigin,
    );
    assert.equal(
      allowedRes.headers.get("access-control-allow-credentials"),
      "true",
    );

    const evilRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil.example.com",
      },
      body: JSON.stringify({
        email: ACTIVE_USER.email,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(evilRes.status, 403);
    assert.equal(evilRes.headers.get("access-control-allow-origin"), null);
  });

  it("Handles malformed JSON body safely with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });

    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; message: string };
    assert.equal(body.success, false);
  });

  it("Handles database failure safely with 503 and no leaked secrets", async () => {
    shouldThrowDbError = true;
    try {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: ACTIVE_USER.email,
          password: TEST_PASSWORD,
        }),
      });

      assert.equal(res.status, 503);
      const rawText = await res.text();
      assert.doesNotMatch(rawText, /postgres:\/\//i);
      assert.doesNotMatch(rawText, /secret:pass/i);
    } finally {
      shouldThrowDbError = false;
    }
  });
});
