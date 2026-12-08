import { requireAuth } from "@/lib/auth-utils";
import { FocusRoom } from "@/components/focus-room/focus-room";

export default async function DashboardPage() {
  await requireAuth();

  return <FocusRoom />;
}
