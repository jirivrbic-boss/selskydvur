import { Need } from "@/components/admin/AdminUi";
import { PhotosPanel } from "@/components/admin/PhotosPanel";

export default function Page() {
  return (
    <Need permission="texts">
      <PhotosPanel />
    </Need>
  );
}
