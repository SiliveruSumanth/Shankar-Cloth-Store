import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import crypto from "crypto";
import { Pool } from "pg";
import {
  LoginBody,
  RegisterBody,
} from "@workspace/api-zod";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "sri_shankar_salt").digest("hex");
}

function generateToken(userId: number): string {
  return Buffer.from(`${userId}:${Date.now()}:sri_shankar_secret`).toString("base64");
}

function parseToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [userId] = decoded.split(":");
    return parseInt(userId, 10);
  } catch {
    return null;
  }
}

export async function getUserFromRequest(req: any): Promise<typeof usersTable.$inferSelect | null> {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  const userId = parseToken(token);
  if (!userId) return null;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  return user ?? null;
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = generateToken(user.id);
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, password, phone } = parsed.data;
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({ name, email, passwordHash: hashPassword(password), phone: phone ?? null, role: "customer" })
    .returning();

  const token = generateToken(user.id);
  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const user = await getUserFromRequest(req);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  });
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.sendStatus(204);
});

// ── Forgot Password: generate OTP ──────────────────────────────────────────
router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const { email } = req.body as { email?: string };
  if (!email || typeof email !== "string") {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, normalizedEmail));

  if (!user) {
    // Vague response to prevent email enumeration
    res.json({ success: true, message: "If this email is registered, an OTP will be sent." });
    return;
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Invalidate any old OTPs for this email
  await pool.query("UPDATE password_reset_otps SET used = TRUE WHERE email = $1", [normalizedEmail]);

  // Store new OTP
  await pool.query(
    "INSERT INTO password_reset_otps (email, otp, expires_at) VALUES ($1, $2, $3)",
    [normalizedEmail, otp, expiresAt]
  );

  // Log to console (in production, send via Twilio SMS or SendGrid email)
  console.log(`[OTP] Password reset for ${normalizedEmail}: ${otp} (valid 10 min)`);

  res.json({
    success: true,
    otp,  // Returned directly for demo — remove in production, send via SMS/email provider
    maskedPhone: user.phone ? `${user.phone.slice(0, 3)}****${user.phone.slice(-3)}` : null,
    maskedEmail: normalizedEmail.replace(/(.{2})(.*)(@.*)/, "$1***$3"),
    hasPhone: !!user.phone,
    message: "OTP generated successfully.",
  });
});

// ── Verify OTP ─────────────────────────────────────────────────────────────
router.post("/auth/verify-otp", async (req, res): Promise<void> => {
  const { email, otp } = req.body as { email?: string; otp?: string };
  if (!email || !otp) {
    res.status(400).json({ error: "Email and OTP are required" });
    return;
  }

  const { rows } = await pool.query(
    `SELECT * FROM password_reset_otps
     WHERE email = $1 AND otp = $2 AND used = FALSE AND expires_at > NOW()
     ORDER BY created_at DESC LIMIT 1`,
    [email.toLowerCase().trim(), otp.trim()]
  );

  if (rows.length === 0) {
    res.status(400).json({ error: "Invalid or expired OTP. Please try again." });
    return;
  }

  // Mark OTP as used
  await pool.query("UPDATE password_reset_otps SET used = TRUE WHERE id = $1", [rows[0].id]);

  // Issue a short-lived reset token
  const resetToken = Buffer.from(`reset:${email.toLowerCase().trim()}:${Date.now()}:sri_shankar_reset`).toString("base64");

  res.json({ success: true, resetToken });
});

// ── Reset Password ──────────────────────────────────────────────────────────
router.post("/auth/reset-password", async (req, res): Promise<void> => {
  const { resetToken, newPassword } = req.body as { resetToken?: string; newPassword?: string };
  if (!resetToken || !newPassword) {
    res.status(400).json({ error: "Reset token and new password are required" });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }

  let email: string;
  let timestamp: number;
  try {
    const decoded = Buffer.from(resetToken, "base64").toString("utf-8");
    const parts = decoded.split(":");
    if (parts[0] !== "reset" || parts[3] !== "sri_shankar_reset") throw new Error("Invalid");
    email = parts[1];
    timestamp = parseInt(parts[2], 10);
  } catch {
    res.status(400).json({ error: "Invalid reset token" });
    return;
  }

  // Token expires in 15 minutes
  if (Date.now() - timestamp > 15 * 60 * 1000) {
    res.status(400).json({ error: "Reset token has expired. Please request a new OTP." });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(400).json({ error: "User not found" });
    return;
  }

  await db
    .update(usersTable)
    .set({ passwordHash: hashPassword(newPassword) })
    .where(eq(usersTable.email, email));

  res.json({ success: true, message: "Password updated successfully. Please log in with your new password." });
});

export default router;
