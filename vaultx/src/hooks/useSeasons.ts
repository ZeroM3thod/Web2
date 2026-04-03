"use client";
import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type Season = Database["public"]["Tables"]["seasons"]["Row"];
type Investment = Database["public"]["Tables"]["season_investments"]["Row"];

export function useSeasons(userId?: string) {
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [myInvestments, setMyInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchSeasons = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("seasons")
      .select("*")
      .in("status", ["open", "running", "paused", "closed"])
      .order("created_at", { ascending: false });
    if (data) setSeasons(data);

    if (userId) {
      const { data: inv } = await supabase
        .from("season_investments")
        .select("*")
        .eq("user_id", userId);
      if (inv) setMyInvestments(inv);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchSeasons();

    const sub = supabase
      .channel("seasons-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "seasons" }, fetchSeasons)
      .subscribe();

    return () => { sub.unsubscribe(); };
  }, [fetchSeasons]);

  const joinSeason = async (seasonId: string, amount: number) => {
    if (!userId) throw new Error("Not authenticated");
    const { error } = await supabase
      .from("season_investments")
      .insert({ user_id: userId, season_id: seasonId, amount });
    if (error) throw error;
    await fetchSeasons();
  };

  const activeSeason = seasons.find((s) => s.status === "open" || s.status === "running");
  const openSeasons = seasons.filter((s) => s.status === "open");
  const runningSeasons = seasons.filter((s) => s.status === "running" || s.status === "open");

  const isInvested = (seasonId: string) =>
    myInvestments.some((inv) => inv.season_id === seasonId);

  const myInvestmentFor = (seasonId: string) =>
    myInvestments.find((inv) => inv.season_id === seasonId);

  return {
    seasons, myInvestments, loading, activeSeason, openSeasons, runningSeasons,
    isInvested, myInvestmentFor, joinSeason, refresh: fetchSeasons,
  };
}