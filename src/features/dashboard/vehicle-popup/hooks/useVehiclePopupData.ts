/* eslint-disable @typescript-eslint/no-explicit-any -- vehicle_popup_funnel_daily is not in the generated Supabase types yet (src/integrations/supabase/types.ts). */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { FunnelRow, PopupPath } from "../types";

const PAGE_SIZE = 1000;

export type VehiclePopupData = { rows: FunnelRow[]; refreshedAt: Date | null };

async function fetchFunnel(): Promise<VehiclePopupData> {
  const rows: FunnelRow[] = [];
  let refreshedAt: Date | null = null;
  let from = 0;
  while (true) {
    const { data, error } = await (supabase as any)
      .from("vehicle_popup_funnel_daily")
      .select("path,outcome,day,vehicles,purchased,refreshed_at")
      .order("day", { ascending: true })
      .order("path", { ascending: true })
      .order("outcome", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data ?? []) as any[];
    for (const r of page) {
      rows.push({
        path: r.path as PopupPath,
        outcome: String(r.outcome),
        day: String(r.day).slice(0, 10),
        vehicles: Number(r.vehicles ?? 0),
        purchased: Number(r.purchased ?? 0),
      });
      const t = r.refreshed_at ? new Date(r.refreshed_at) : null;
      if (t && !Number.isNaN(t.getTime()) && (!refreshedAt || t > refreshedAt)) refreshedAt = t;
    }
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return { rows, refreshedAt };
}

export function useVehiclePopupData() {
  const q = useQuery({ queryKey: ["vehicle-popup-funnel"], queryFn: fetchFunnel, staleTime: 5 * 60_000 });
  return {
    rows: q.data?.rows ?? [],
    refreshedAt: q.data?.refreshedAt ?? null,
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
  };
}
