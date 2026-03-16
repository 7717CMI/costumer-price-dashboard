import DashboardClient from "./dashboard-client";
import { loadDashboardData } from "@/lib/dashboard-data";

export default function Home() {
  const records = loadDashboardData();
  const tenderPassed = records.filter((r) => r.tenderPassed);
  return <DashboardClient records={tenderPassed} />;
}
