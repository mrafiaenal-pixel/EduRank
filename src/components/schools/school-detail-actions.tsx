"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, GitCompareArrows, Plus, Share2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCompare } from "@/hooks/use-compare";
import type { School } from "@/types/school";

export function SchoolDetailActions({ school }: { school: School }) {
  const { isSelected, addSchool, removeSchool, isFull, selectedSchools } =
    useCompare();
  const [copiedNpsn, setCopiedNpsn] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const selected = isSelected(school.npsn);
  const compareHref =
    selectedSchools.length > 0
      ? `/bandingkan?npsn=${selectedSchools.map((s) => s.npsn).join(",")}`
      : `/bandingkan?npsn=${school.npsn}`;

  const handleCopyNpsn = async () => {
    try {
      await navigator.clipboard.writeText(school.npsn);
      setCopiedNpsn(true);
      setTimeout(() => setCopiedNpsn(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Direktori
        </Link>

        <Button
          variant={selected ? "primary" : "outline"}
          size="sm"
          disabled={!selected && isFull}
          onClick={() =>
            selected ? removeSchool(school.npsn) : addSchool(school)
          }
        >
          {selected ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Dalam Perbandingan
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah ke Bandingkan
            </>
          )}
        </Button>

        <Link
          href={compareHref}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
          Buka Bandingkan
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopyNpsn}>
          {copiedNpsn ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              NPSN Disalin
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Salin NPSN
            </>
          )}
        </Button>
        <Button variant="outline" size="sm" onClick={handleCopyUrl}>
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Tautan Disalin
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Bagikan
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
