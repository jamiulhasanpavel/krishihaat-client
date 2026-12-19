import { notFound } from "next/navigation";
import PreOrderForm from "@/components/batches/PreOrderForm";
import { demoBatches } from "@/constants/demoData";

export function generateStaticParams() {
  return demoBatches.map((batch) => ({ batchId: batch.id }));
}

export default async function PreOrderPage({ params }) {
  const { batchId } = await params;
  const batch = demoBatches.find((item) => item.id === batchId);

  if (!batch) notFound();

  return <PreOrderForm batch={batch} />;
}
