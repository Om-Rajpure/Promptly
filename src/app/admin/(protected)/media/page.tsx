import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";
import { getAdminMediaAssets } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await getAdminMediaAssets();
  return <MediaLibraryManager initialAssets={assets} />;
}
