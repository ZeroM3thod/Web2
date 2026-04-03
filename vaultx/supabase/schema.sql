-- ═══════════════════════════════════════════════════════
--  VaultX — Full Supabase Schema
--  Run in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ───────────────────────────────────────────────────────
--  ENUMS
-- ───────────────────────────────────────────────────────
CREATE TYPE user_role        AS ENUM ('user', 'admin');
CREATE TYPE user_status      AS ENUM ('active', 'suspended', 'pending');
CREATE TYPE season_status    AS ENUM ('open', 'running', 'paused', 'closed');
CREATE TYPE tx_type          AS ENUM ('deposit', 'withdrawal');
CREATE TYPE tx_status        AS ENUM ('pending', 'approved', 'completed', 'rejected');
CREATE TYPE network_type     AS ENUM ('TRC-20', 'ERC-20', 'BEP-20');

-- ───────────────────────────────────────────────────────
--  PROFILES (extends auth.users)
-- ───────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id               UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name        TEXT NOT NULL DEFAULT '',
  username         TEXT UNIQUE,
  phone            TEXT,
  country          TEXT DEFAULT 'Bangladesh',
  role             user_role NOT NULL DEFAULT 'user',
  status           user_status NOT NULL DEFAULT 'active',
  balance          NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_invested   NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_withdrawn  NUMERIC(18,2) NOT NULL DEFAULT 0,
  total_profit     NUMERIC(18,2) NOT NULL DEFAULT 0,
  referral_code    TEXT UNIQUE,
  referred_by      UUID REFERENCES public.profiles(id),
  referral_earnings NUMERIC(18,2) NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger: auto-generate referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := 'VAULT-' ||
      UPPER(SUBSTRING(NEW.id::TEXT, 1, 4)) || '-' ||
      UPPER(SUBSTRING(NEW.id::TEXT, 10, 4));
  END IF;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER profiles_before_insert
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION generate_referral_code();

CREATE TRIGGER profiles_before_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION generate_referral_code();

-- ───────────────────────────────────────────────────────
--  SEASONS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.seasons (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT NOT NULL,
  status            season_status NOT NULL DEFAULT 'open',
  entry_open_date   DATE NOT NULL,
  entry_close_date  DATE NOT NULL,
  start_date        DATE NOT NULL,
  finish_date       DATE NOT NULL,
  roi_min           NUMERIC(6,2) NOT NULL DEFAULT 0,
  roi_max           NUMERIC(6,2) NOT NULL DEFAULT 0,
  final_roi         NUMERIC(6,2),
  pool_size         NUMERIC(18,2) NOT NULL DEFAULT 5000000,
  pool_filled       NUMERIC(18,2) NOT NULL DEFAULT 0,
  min_entry         NUMERIC(18,2) NOT NULL DEFAULT 100,
  max_entry         NUMERIC(18,2) NOT NULL DEFAULT 50000,
  total_investors   INTEGER NOT NULL DEFAULT 0,
  auto_close        BOOLEAN NOT NULL DEFAULT FALSE,
  auto_close_roi    NUMERIC(6,2),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_roi CHECK (roi_min <= roi_max),
  CONSTRAINT valid_dates CHECK (entry_close_date >= entry_open_date AND finish_date >= start_date)
);

-- ───────────────────────────────────────────────────────
--  SEASON INVESTMENTS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.season_investments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  season_id   UUID NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  amount      NUMERIC(18,2) NOT NULL,
  final_return NUMERIC(18,2),
  profit      NUMERIC(18,2),
  payout_at   TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, season_id)
);

-- ───────────────────────────────────────────────────────
--  DEPOSITS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.deposits (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount       NUMERIC(18,2) NOT NULL,
  network      network_type NOT NULL,
  wallet_from  TEXT,
  tx_hash      TEXT,
  status       tx_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  processed_by UUID REFERENCES public.profiles(id),
  processed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────
--  WITHDRAWALS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.withdrawals (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount          NUMERIC(18,2) NOT NULL,
  fee             NUMERIC(18,2) NOT NULL DEFAULT 0.5,
  net_amount      NUMERIC(18,2),
  wallet_address  TEXT NOT NULL,
  network         network_type NOT NULL DEFAULT 'BEP-20',
  note            TEXT,
  status          tx_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  tx_hash         TEXT,
  referrer_commission NUMERIC(18,2) DEFAULT 0,
  commission_paid BOOLEAN DEFAULT FALSE,
  processed_by    UUID REFERENCES public.profiles(id),
  processed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger: calculate net amount & referral commission
CREATE OR REPLACE FUNCTION calc_withdrawal_amounts()
RETURNS TRIGGER AS $$
DECLARE
  user_referrer UUID;
  profit_amount NUMERIC(18,2);
BEGIN
  NEW.net_amount := NEW.amount - NEW.fee;

  -- Commission is 10% of profit only
  -- Profit = amount being withdrawn that comes from returns (simplified: 10% of net)
  -- In a real scenario you'd calculate based on investment ROI
  SELECT referred_by INTO user_referrer
  FROM public.profiles WHERE id = NEW.user_id;

  IF user_referrer IS NOT NULL THEN
    NEW.referrer_commission := ROUND(NEW.net_amount * 0.10, 2);
  ELSE
    NEW.referrer_commission := 0;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER withdrawals_before_insert
  BEFORE INSERT ON public.withdrawals
  FOR EACH ROW EXECUTE FUNCTION calc_withdrawal_amounts();

-- Trigger: on withdrawal approval, update balances & pay commission
CREATE OR REPLACE FUNCTION process_withdrawal_approval()
RETURNS TRIGGER AS $$
DECLARE
  user_referrer UUID;
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    -- Deduct from user balance
    UPDATE public.profiles
    SET balance = balance - NEW.amount,
        total_withdrawn = total_withdrawn + NEW.amount
    WHERE id = NEW.user_id;

    -- Pay commission to referrer
    IF NEW.referrer_commission > 0 THEN
      SELECT referred_by INTO user_referrer
      FROM public.profiles WHERE id = NEW.user_id;

      IF user_referrer IS NOT NULL THEN
        UPDATE public.profiles
        SET balance = balance + NEW.referrer_commission,
            referral_earnings = referral_earnings + NEW.referrer_commission
        WHERE id = user_referrer;

        NEW.commission_paid := TRUE;
      END IF;
    END IF;

    NEW.processed_at := NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER withdrawals_status_change
  BEFORE UPDATE ON public.withdrawals
  FOR EACH ROW EXECUTE FUNCTION process_withdrawal_approval();

-- Trigger: on deposit approval, update user balance
CREATE OR REPLACE FUNCTION process_deposit_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    UPDATE public.profiles
    SET balance = balance + NEW.amount,
        total_invested = total_invested + NEW.amount
    WHERE id = NEW.user_id;
    NEW.processed_at := NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER deposits_status_change
  BEFORE UPDATE ON public.deposits
  FOR EACH ROW EXECUTE FUNCTION process_deposit_approval();

-- ───────────────────────────────────────────────────────
--  PLATFORM SETTINGS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by  UUID REFERENCES public.profiles(id)
);

-- ───────────────────────────────────────────────────────
--  NOTIFICATIONS
-- ───────────────────────────────────────────────────────
CREATE TABLE public.notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  read       BOOLEAN NOT NULL DEFAULT FALSE,
  type       TEXT NOT NULL DEFAULT 'info', -- info | success | warning | error
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ───────────────────────────────────────────────────────
--  ROW LEVEL SECURITY
-- ───────────────────────────────────────────────────────
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasons           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.season_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deposits          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications     ENABLE ROW LEVEL SECURITY;

-- Helper: is current user admin?
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- PROFILES policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (id = auth.uid())
  WITH CHECK (role = (SELECT role FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR ALL USING (is_admin());
CREATE POLICY "Service can insert profiles"
  ON public.profiles FOR INSERT WITH CHECK (TRUE);

-- SEASONS policies
CREATE POLICY "Everyone can view open/running seasons"
  ON public.seasons FOR SELECT USING (status IN ('open','running','closed'));
CREATE POLICY "Admins can manage seasons"
  ON public.seasons FOR ALL USING (is_admin());

-- INVESTMENTS policies
CREATE POLICY "Users view own investments"
  ON public.season_investments FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can invest"
  ON public.season_investments FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins can view all investments"
  ON public.season_investments FOR ALL USING (is_admin());

-- DEPOSITS policies
CREATE POLICY "Users view own deposits"
  ON public.deposits FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create deposits"
  ON public.deposits FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage deposits"
  ON public.deposits FOR ALL USING (is_admin());

-- WITHDRAWALS policies
CREATE POLICY "Users view own withdrawals"
  ON public.withdrawals FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create withdrawals"
  ON public.withdrawals FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage withdrawals"
  ON public.withdrawals FOR ALL USING (is_admin());

-- SETTINGS policies
CREATE POLICY "Everyone can read settings"
  ON public.settings FOR SELECT USING (TRUE);
CREATE POLICY "Admins can manage settings"
  ON public.settings FOR ALL USING (is_admin());

-- NOTIFICATIONS policies
CREATE POLICY "Users view own notifications"
  ON public.notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Service can insert notifications"
  ON public.notifications FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admins view all notifications"
  ON public.notifications FOR SELECT USING (is_admin());

-- ───────────────────────────────────────────────────────
--  REALTIME
-- ───────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.deposits;
ALTER PUBLICATION supabase_realtime ADD TABLE public.withdrawals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.settings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.seasons;

-- ───────────────────────────────────────────────────────
--  NEW USER TRIGGER (create profile on signup)
-- ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  referrer_profile UUID;
  ref_code TEXT;
BEGIN
  -- Check for referral code in metadata
  ref_code := NEW.raw_user_meta_data->>'referral_code';
  IF ref_code IS NOT NULL THEN
    SELECT id INTO referrer_profile
    FROM public.profiles WHERE referral_code = ref_code;
  END IF;

  INSERT INTO public.profiles (id, full_name, role, referred_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    CASE WHEN NEW.email = 'admin@mail.com' THEN 'admin' ELSE 'user' END,
    referrer_profile
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();