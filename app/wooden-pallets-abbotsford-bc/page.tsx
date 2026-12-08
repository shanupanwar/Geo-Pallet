import AreaPage from "@/components/AreaPage";
import { areaBySlug } from "@/content/data/areas";
import { pageMetadata } from "@/lib/seo";

const area = areaBySlug("wooden-pallets-abbotsford-bc")!;

export const metadata = pageMetadata({
  title: area.title,
  description: area.description,
  path: `/${area.slug}/`,
  image: area.photo.src,
  imageAlt: area.photo.alt,
});

export default function Page() {
  return <AreaPage area={area} />;
}
