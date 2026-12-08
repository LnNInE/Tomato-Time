import { requireAuth } from "@/lib/auth-utils";
import { TomatoShop } from "@/components/social/tomato-shop";

export default async function ShopPage() {
  await requireAuth();
  return <TomatoShop />;
}
