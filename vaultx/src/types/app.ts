import { z } from "zod";

// ── AUTH ──
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-z0-9._]+$/, "Only lowercase letters, numbers, dots and underscores"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  referral_code: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string(),
  terms: z.literal(true, { errorMap: () => ({ message: "You must accept the Terms & Conditions" }) }),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

// ── DEPOSIT ──
export const depositSchema = z.object({
  amount: z.number().min(10, "Minimum deposit is $10"),
  network: z.enum(["TRC-20", "ERC-20", "BEP-20"]),
  tx_hash: z.string().min(10, "Please enter a valid transaction hash"),
  wallet_from: z.string().optional(),
});

// ── WITHDRAWAL ──
export const withdrawalSchema = z.object({
  amount: z.number().min(10, "Minimum withdrawal is $10"),
  wallet_address: z.string().min(26, "Invalid wallet address"),
  network: z.enum(["TRC-20", "ERC-20", "BEP-20"]).default("BEP-20"),
  note: z.string().max(500).optional(),
});

// ── PROFILE UPDATE ──
export const profileUpdateSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9._]+$/, "Only lowercase letters, numbers, dots and underscores")
    .optional(),
  phone: z.string().optional(),
  country: z.string().optional(),
});

// ── SEASON (admin) ──
export const seasonCreateSchema = z.object({
  name: z.string().min(2),
  entry_open_date: z.string(),
  entry_close_date: z.string(),
  start_date: z.string(),
  finish_date: z.string(),
  roi_min: z.number().min(0),
  roi_max: z.number().min(0),
  pool_size: z.number().min(1000),
  min_entry: z.number().min(1),
  max_entry: z.number().min(1),
}).refine((d) => d.roi_min <= d.roi_max, { message: "Min ROI must be ≤ Max ROI", path: ["roi_max"] })
  .refine((d) => new Date(d.finish_date) > new Date(d.start_date), { message: "Finish date must be after start date", path: ["finish_date"] });

// ── ADMIN APPROVE/REJECT ──
export const approveDepositSchema = z.object({ id: z.string().uuid() });
export const rejectDepositSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(10, "Please provide a detailed rejection reason"),
});

export const approveWithdrawalSchema = z.object({
  id: z.string().uuid(),
  tx_hash: z.string().min(6, "Transaction hash is required"),
});

export const rejectWithdrawalSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().min(10, "Please provide a detailed rejection reason"),
});

// ── TYPE EXPORTS ──
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type DepositInput = z.infer<typeof depositSchema>;
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type SeasonCreateInput = z.infer<typeof seasonCreateSchema>;