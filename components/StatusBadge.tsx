import { STATUS_LABEL, type VillaStatus } from "@/lib/villaTypes";

const TONE: Record<VillaStatus, string> = {
  design: "bg-[#e3f4e8] text-[#1c6b3a]",
  ongoing: "bg-[#fff0d6] text-[#8a5a00]",
  sold: "bg-[#eceff5] text-[#4a556b]",
};

export default function StatusBadge({ status, className = "" }: { status: VillaStatus; className?: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[0.72rem] font-semibold ${TONE[status] ?? TONE.design} ${className}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
