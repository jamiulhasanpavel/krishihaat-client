import { notFound } from "next/navigation";
import PreOrderForm from "@/components/batches/PreOrderForm";
import { apiFetch } from "@/lib/api";

export default async function PreOrderPage({ params }) {
  const { batchId } = await params;
  let batch;
  try {
    batch = await apiFetch(`/api/batches/${batchId}`, { cache: "no-store" });
  } catch (error) {
    if (error.message === "Batch not found" || error.message === "Invalid batch ID") notFound();
    throw error;
  }

  return <PreOrderForm batch={batch} />;
}
