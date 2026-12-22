import BatchListing from "@/components/batches/BatchListing";

export default async function BatchesPage({ searchParams }) {
  const { search, category, district, sort, page } = await searchParams;
  const initialSearch = Array.isArray(search) ? search[0] : search || "";
  const initialCategory = Array.isArray(category) ? category[0] : category || "";
  const initialDistrict = Array.isArray(district) ? district[0] : district || "";
  const initialSort = Array.isArray(sort) ? sort[0] : sort || "harvest-asc";
  const initialPage = Math.max(1, Number(Array.isArray(page) ? page[0] : page) || 1);

  return (
    <BatchListing
      key={`${initialSearch}:${initialCategory}:${initialDistrict}:${initialSort}:${initialPage}`}
      initialSearch={initialSearch}
      initialCategory={initialCategory}
      initialDistrict={initialDistrict}
      initialSort={initialSort}
      initialPage={initialPage}
    />
  );
}
