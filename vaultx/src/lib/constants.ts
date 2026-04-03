// ── NETWORKS ──
export const NETWORKS = ["TRC-20", "ERC-20", "BEP-20"] as const;
export type Network = (typeof NETWORKS)[number];

export const NETWORK_FEES: Record<Network, { fee: number; time: string; feeLabel: string }> = {
  "TRC-20": { fee: 1,   time: "1–3 minutes",  feeLabel: "~1 USDT" },
  "ERC-20": { fee: 5,   time: "2–5 minutes",  feeLabel: "~5 USDT (gas varies)" },
  "BEP-20": { fee: 0.5, time: "1–2 minutes",  feeLabel: "~0.5 USDT" },
};

export const DEPOSIT_ADDRESSES: Record<Network, string> = {
  "TRC-20": "TXkPqV9sZbUmWHvCaZLfwBgY3qNxR8eKdM",
  "ERC-20": "0x4aF3bC2e8f1D9Aa72cE63b5B87dF4e1C9Ab3D5E",
  "BEP-20": "0x7bC9dE3F4a2B1c8Ef5A6D7e923cFb47D1aE8c9B",
};

// ── REFERRAL ──
export const REFERRAL_COMMISSION_RATE = 0.10; // 10% of profit

// ── DEPOSIT ──
export const MIN_DEPOSIT = 10;
export const MIN_WITHDRAWAL = 10;

// ── SEASON ──
export const SEASON_STATUSES = ["open", "running", "paused", "closed"] as const;
export type SeasonStatus = (typeof SEASON_STATUSES)[number];

// ── PAGINATION ──
export const DEFAULT_PAGE_SIZE = 10;

// ── APP ──
export const APP_NAME = "VaultX";
export const ADMIN_EMAIL = "admin@mail.com";
export const SUPPORT_EMAIL = "support@vaultx.io";
export const TELEGRAM_HANDLE = "@VaultXOfficial";

// ── SETTINGS KEYS ──
export const SETTINGS_KEYS = {
  HOMEPAGE_STATS: "homepage_stats",
  DISPLAY_OPTIONS: "display_options",
  PLATFORM_INFO: "platform_info",
} as const;

// ── DEFAULT SETTINGS ──
export const DEFAULT_HOMEPAGE_STATS = {
  running_season: "Season 4",
  total_investors: 50000,
  last_season: "Season 3",
  last_season_roi: "+28.4%",
  total_paid_out: 4200000,
  total_invested: 104200000,
  avg_roi: "+23.4%",
  payout_rate: "99.8%",
  total_seasons: 3,
  referral_rate: "10%",
};

export const DEFAULT_DISPLAY_OPTIONS = {
  show_stats_ticker: true,
  show_season_badge: true,
  show_referral_section: true,
  show_testimonials: true,
  maintenance_mode: false,
  allow_registrations: true,
};

export const DEFAULT_PLATFORM_INFO = {
  name: "VaultX",
  tagline: "Where Capital Meets Discipline",
  support_email: "support@vaultx.io",
  telegram: "VaultXOfficial",
  hq: "Dhaka, Bangladesh",
  founded: 2023,
  description:
    "A structured investment platform operating through defined seasonal cycles with full transparency and consistent returns since 2023.",
};