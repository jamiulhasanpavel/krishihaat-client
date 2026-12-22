"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

export default function PaymentResultToast({ status }) {
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;

    const normalizedStatus = String(status || "").toLowerCase();
    if (normalizedStatus === "paid" || normalizedStatus === "valid") {
      toast.success("Payment successful. Your order is confirmed.");
    } else if (status === "failed") {
      toast.error("Payment was not completed.");
    } else if (status === "cancelled") {
      toast.warning("Payment was cancelled.");
    }
  }, [status]);

  return null;
}
