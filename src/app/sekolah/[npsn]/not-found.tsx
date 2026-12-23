import Link from "next/link";
import { ArrowLeft, FileSearch } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { buttonVariants } from "@/components/ui/button";

export default function SchoolNotFound() {
  return (
    <PageContainer className="py-16">
      <div className="mx-auto max-w-lg rounded-sm border border-border bg-surface p-8 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-subtle text-secondary">
          <FileSearch className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-foreground">
          Sekolah tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-secondary">
          NPSN yang Anda minta tidak ditemukan dalam dataset direktori EduRank
          ID saat ini.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Direktori
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
