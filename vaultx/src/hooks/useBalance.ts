"use client";
import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

export function useBalance(userId?: string) {
  const [balance, setBalance] = useState<number>(0);
  const [totalInvested, setTotalInvested] = useState<number>(0);
  const [totalWithdrawn, setTotalWithdrawn] = useState<number>(0);
  const [totalProfit, setTotalProfit] = useState<number>(0);
  const [referralEarnings, setReferralEarnings] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchBalance = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from("profiles")
      .select("balance, total_invested, total_withdrawn, total_profit, referral_earnings")
      .eq("id", userId)
      .single();

    if (data) {
      setBalance(data.balance);
      setTotalInvested(data.total_invested);
      setTotalWithdrawn(data.total_withdrawn);
      setTotalProfit(data.total_profit);
      setReferralEarnings(data.referral_earnings);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchBalance();
    if (!userId) return;

    // Realtime balance updates
    const sub = supabase
      .channel(`balance:${userId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${userId}` },
        (payload) => {
          const r = payload.new as Record<string, number>;
          setBalance(r.balance);
          setTotalInvested(r.total_invested);
          setTotalWithdrawn(r.total_withdrawn);
          setTotalProfit(r.total_profit);
          setReferralEarnings(r.referral_earnings);
        }
      )
      .subscribe();

    return () => { sub.unsubscribe(); };
  }, [userId, fetchBalance]);

  return { balance, totalInvested, totalWithdrawn, totalProfit, referralEarnings, loading, refresh: fetchBalance };
}