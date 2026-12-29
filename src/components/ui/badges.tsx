import { cn } from "@/lib/utils";

const FULFILLMENT_STYLES: Record<string, string> = {
  AWAITING_PAYMENT: "bg-[#F3EDE4] text-[#6B5A45] border-[#DFD4C4]",
  PAID: "bg-[#E8F0EC] text-[#264E3B] border-[#C7DDD1]",
  PROCESSING: "bg-[#F4EEE1] text-[#7A511D] border-[#E4D3B2]",
  QUALITY_CHECK: "bg-[#EEEAF5] text-[#4C3A6B] border-[#D5CBE8]",
  SHIPPED: "bg-[#E6EEF6] text-[#22476B] border-[#C5D8EC]",
  DELIVERED: "bg-[#E4EFE8] text-[#1F4A35] border-[#BED8C8]",
  CANCELLED: "bg-[#F6E8E7] text-[#7D2B27] border-[#E4C6C4]",
  REFUNDED: "bg-[#F3ECEB] text-[#6B423F] border-[#E0CECC]",
  APPROVED: "bg-[#E4EFE8] text-[#1F4A35] border-[#BED8C8]",
  PENDING: "bg-[#F4EEE1] text-[#7A511D] border-[#E4D3B2]",
  HIDDEN: "bg-[#EFECE7] text-[#5F564D] border-[#DBD4C9]",
  ACTIVE: "bg-[#E4EFE8] text-[#1F4A35] border-[#BED8C8]",
  DRAFT: "bg-[#F3EDE4] text-[#6B5A45] border-[#DFD4C4]",
  ARCHIVED: "bg-[#EFECE7] text-[#5F564D] border-[#DBD4C9]",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const label = status.replace(/_/g, " ").toLowerCase();
  const styles = FULFILLMENT_STYLES[status] ?? "bg-[#F3EDE4] text-[#5F564D] border-[#E2D9CD]";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-wide whitespace-nowrap",
        styles,
        className
      )}
    >
      {label}
    </span>
  );
}

