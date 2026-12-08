import { requireAuth } from "@/lib/auth-utils";
import { MattersCalendar } from "@/components/matters/matters-calendar";

export default async function MattersPage() {
  await requireAuth();
  return <MattersCalendar />;
}
