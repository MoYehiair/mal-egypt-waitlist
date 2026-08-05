export const MARKETS = ["egypt", "pakistan", "philippines"] as const;
export type Market = (typeof MARKETS)[number];

export const REFERRAL_SOURCES = [
  "search",
  "social",
  "friend",
  "ads",
  "other",
] as const;
export type ReferralSource = (typeof REFERRAL_SOURCES)[number];

export type WaitlistSignup = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  referral_source: string;
  market: Market;
  created_at: string;
};

export type WaitlistInsert = {
  full_name: string;
  email?: string | null;
  phone?: string | null;
  referral_source: string;
  market: Market;
};
