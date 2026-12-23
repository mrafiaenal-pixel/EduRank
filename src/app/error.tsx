"use client";

import { useEffect } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("EduRank ID error boundary:", error);
  }, [error]);

  return (
    <PageContainer className="py-16">
      <ErrorState
        title="Terjadi gangguan pada halaman"
        message={
          error.message ||
          "Sistem mengalami kendala saat memproses permintaan Anda. Silakan muat ulang halaman."
        }
        onRetry={reset}
      />
    </PageContainer>
  );
}
