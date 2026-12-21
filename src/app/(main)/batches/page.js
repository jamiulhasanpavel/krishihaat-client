import BatchListing from "@/components/batches/BatchListing";

export default async function BatchesPage({ searchParams }) {
  const { search, category } = await searchParams;
  const initialSearch = Array.isArray(search) ? search[0] : search || "";
  const initialCategory = Array.isArray(category) ? category[0] : category || "";

  return (
    <BatchListing
      key={`${initialSearch}:${initialCategory}`}
      initialSearch={initialSearch}
      initialCategory={initialCategory}
    />
  );
}
