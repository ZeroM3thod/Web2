export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          username: string | null;
          phone: string | null;
          country: string | null;
          role: "user" | "admin";
          status: "active" | "suspended" | "pending";
          balance: number;
          total_invested: number;
          total_withdrawn: number;
          total_profit: number;
          referral_code: string | null;
          referred_by: string | null;
          referral_earnings: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      seasons: {
        Row: {
          id: string;
          name: string;
          status: "open" | "running" | "paused" | "closed";
          entry_open_date: string;
          entry_close_date: string;
          start_date: string;
          finish_date: string;
          roi_min: number;
          roi_max: number;
          final_roi: number | null;
          pool_size: number;
          pool_filled: number;
          min_entry: number;
          max_entry: number;
          total_investors: number;
          auto_close: boolean;
          auto_close_roi: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["seasons"]["Row"]> & {
          name: string;
          entry_open_date: string;
          entry_close_date: string;
          start_date: string;
          finish_date: string;
          roi_min: number;
          roi_max: number;
        };
        Update: Partial<Database["public"]["Tables"]["seasons"]["Row"]>;
      };
      deposits: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          network: "TRC-20" | "ERC-20" | "BEP-20";
          wallet_from: string | null;
          tx_hash: string | null;
          status: "pending" | "approved" | "completed" | "rejected";
          rejection_reason: string | null;
          processed_by: string | null;
          processed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          amount: number;
          network: "TRC-20" | "ERC-20" | "BEP-20";
          tx_hash?: string;
          wallet_from?: string;
        };
        Update: Partial<Database["public"]["Tables"]["deposits"]["Row"]>;
      };
      withdrawals: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          fee: number;
          net_amount: number | null;
          wallet_address: string;
          network: "TRC-20" | "ERC-20" | "BEP-20";
          note: string | null;
          status: "pending" | "approved" | "completed" | "rejected";
          rejection_reason: string | null;
          tx_hash: string | null;
          referrer_commission: number;
          commission_paid: boolean;
          processed_by: string | null;
          processed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          amount: number;
          wallet_address: string;
          network?: "TRC-20" | "ERC-20" | "BEP-20";
          note?: string;
        };
        Update: Partial<Database["public"]["Tables"]["withdrawals"]["Row"]>;
      };
      settings: {
        Row: { key: string; value: Json; updated_at: string; updated_by: string | null };
        Insert: { key: string; value: Json };
        Update: { value?: Json; updated_by?: string };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          read: boolean;
          type: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          title: string;
          message: string;
          type?: string;
        };
        Update: { read?: boolean };
      };
      season_investments: {
        Row: {
          id: string;
          user_id: string;
          season_id: string;
          amount: number;
          final_return: number | null;
          profit: number | null;
          payout_at: string | null;
          created_at: string;
        };
        Insert: { user_id: string; season_id: string; amount: number };
        Update: Partial<Database["public"]["Tables"]["season_investments"]["Row"]>;
      };
    };
  };
};