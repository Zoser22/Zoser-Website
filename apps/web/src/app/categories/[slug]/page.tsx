import { notFound } from "next/navigation";
import { Catalog } from "@/components/store/catalog/Catalog";
import { categories, type Category } from "@/lib/catalog";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return Object.keys(categories).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: categories[slug as Category] ?? "Category" };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!Object.hasOwn(categories, slug)) notFound();
  return (
    <Catalog
      key={slug}
      category={slug as Category}
      title={categories[slug as Category]}
    />
  );
}
