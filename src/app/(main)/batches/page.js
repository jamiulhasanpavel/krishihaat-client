import BatchListing from "@/components/batches/BatchListing";

export default async function BatchesPage({ searchParams }) {
  const { search } = await searchParams;
  const initialSearch = Array.isArray(search) ? search[0] : search || "";

  return <BatchListing initialSearch={initialSearch} />;
}
