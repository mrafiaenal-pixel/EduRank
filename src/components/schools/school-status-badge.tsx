import { Badge } from "@/components/ui/badge";
import { formatStatusLabel } from "@/lib/utils";
import type { Accreditation, DataQuality, SchoolStatus } from "@/types/school";

export function SchoolStatusBadge({ status }: { status: SchoolStatus }) {
  return (
    <Badge variant={status === "negeri" ? "accent" : "neutral"}>
      {formatStatusLabel(status)}
    </Badge>
  );
}

export function AccreditationBadge({
  accreditation,
}: {
  accreditation: Accreditation;
}) {
  if (!accreditation) {
    return <span className="text-xs text-muted">Data tidak tersedia</span>;
  }

  const variant =
    accreditation === "A"
      ? "success"
      : accreditation === "B"
        ? "neutral"
        : "warning";

  return (
    <Badge variant={variant} className="font-mono">
      {accreditation}
    </Badge>
  );
}

export function DataQualityBadge({
  quality,
  isSimulated,
}: {
  quality: DataQuality;
  isSimulated?: boolean;
}) {
  if (isSimulated || quality === "estimated") {
    return <Badge variant="warning">Data Estimasi / Simulasi</Badge>;
  }
  if (quality === "historical") {
    return <Badge variant="accent">Arsip Historis 2022</Badge>;
  }
  if (quality === "official") {
    return <Badge variant="success">Data Resmi</Badge>;
  }
  return <Badge variant="neutral">Data Tidak Tersedia</Badge>;
}
