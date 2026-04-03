"use client";
import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";

type TableName = "deposits" | "withdrawals" | "seasons" | "profiles" | "notifications";
type EventType = "INSERT" | "UPDATE" | "DELETE" | "*";

interface RealtimeOptions {
  table: TableName;
  event?: EventType;
  filter?: string;
  onData: (payload: Record<string, unknown>) => void;
}

export function useRealtime({ table, event = "*", filter, onData }: RealtimeOptions) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const channelName = `${table}-${event}-${filter ?? "all"}-${Date.now()}`;
    const config: Parameters<RealtimeChannel["on"]>[1] = {
      event,
      schema: "public",
      table,
      ...(filter ? { filter } : {}),
    };

    channelRef.current = supabase
      .channel(channelName)
      .on("postgres_changes" as Parameters<RealtimeChannel["on"]>[0], config, (payload) => {
        onData(payload as Record<string, unknown>);
      })
      .subscribe();

    return () => {
      channelRef.current?.unsubscribe();
    };
  }, [table, event, filter]);
}

export function useNotifications(userId: string, onNew: (n: Record<string, unknown>) => void) {
  useRealtime({
    table: "notifications",
    event: "INSERT",
    filter: `user_id=eq.${userId}`,
    onData: onNew,
  });
}