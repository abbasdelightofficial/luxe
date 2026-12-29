import { Star } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/ui/badges";
import { prisma } from "@/lib/prisma";
import { moderateReviewAction } from "@/actions/admin";
import { formatShortDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { fullName: true, email: true } },
      product: { select: { name: true } },
    },
  });

  return (
    <AdminShell
      title="Review Moderation"
      subtitle="Approve verified client feedback or hide spam before it reaches product pages"
    >
      <div className="space-y-4">
        {reviews.map((r) => (
          <article key={r.id} className="flex flex-wrap items-start justify-between gap-4 border border-[#E2D9CD] bg-white p-5">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <StatusBadge status={r.status} />
                <div className="flex items-center gap-0.5 text-[#8A6B44]">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-[11px] text-[#7D6951]">{formatShortDate(r.createdAt)}</span>
                {r.isVerifiedPurchase && <span className="text-[11px] font-semibold text-[#2F5D46]">Verified Purchase</span>}
              </div>
              <h2 className="mt-2 font-serif text-xl text-[#181615]">{r.title}</h2>
              <p className="mt-1 text-sm text-[#4C443C]">{r.comment}</p>
              <p className="mt-2 text-xs text-[#7D6951]">
                {r.user.fullName} ({r.user.email}) on <strong>{r.product.name}</strong>
              </p>
            </div>
            <div className="flex gap-2">
              <form action={async () => { "use server"; await moderateReviewAction(r.id, "APPROVED"); }}>
                <button type="submit" className="bg-[#2F5D46] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                  Approve
                </button>
              </form>
              <form action={async () => { "use server"; await moderateReviewAction(r.id, "HIDDEN"); }}>
                <button type="submit" className="border border-[#D8CEC0] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F564D]">
                  Hide
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}

