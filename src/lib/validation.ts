import { z } from "zod";
import { MARKETS, REFERRAL_SOURCES } from "./types";

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .transform((v) => v.toLowerCase());

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s\-]{7,18}$/, "Enter a valid phone number");

export const signupSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(120, "Full name is too long"),
    email: z.string().trim().optional().or(z.literal("")),
    phone: z.string().trim().optional().or(z.literal("")),
    referral_source: z.enum(REFERRAL_SOURCES, {
      error: "Select how you heard about Mal",
    }),
    market: z.enum(MARKETS).default("egypt"),
  })
  .superRefine((data, ctx) => {
    const hasEmail = Boolean(data.email && data.email.length > 0);
    const hasPhone = Boolean(data.phone && data.phone.length > 0);

    if (!hasEmail && !hasPhone) {
      ctx.addIssue({
        code: "custom",
        message: "Provide an email or phone number",
        path: ["email"],
      });
      return;
    }

    if (hasEmail) {
      const result = emailSchema.safeParse(data.email);
      if (!result.success) {
        ctx.addIssue({
          code: "custom",
          message: result.error.issues[0]?.message ?? "Invalid email",
          path: ["email"],
        });
      }
    }

    if (hasPhone) {
      const result = phoneSchema.safeParse(data.phone);
      if (!result.success) {
        ctx.addIssue({
          code: "custom",
          message: result.error.issues[0]?.message ?? "Invalid phone",
          path: ["phone"],
        });
      }
    }
  })
  .transform((data) => ({
    full_name: data.full_name,
    email: data.email && data.email.length > 0 ? data.email.toLowerCase() : null,
    phone: data.phone && data.phone.length > 0 ? data.phone.replace(/\s+/g, " ").trim() : null,
    referral_source: data.referral_source,
    market: data.market,
  }));

export type SignupInput = z.infer<typeof signupSchema>;
