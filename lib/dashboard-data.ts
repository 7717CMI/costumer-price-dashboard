import "server-only";
import type { DashboardRecord } from "@/lib/dashboard-shared";
import records from "@/data/dashboard-data.json";

export function loadDashboardData(): DashboardRecord[] {
  return records as DashboardRecord[];
}
