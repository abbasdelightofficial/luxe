import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { csvCell } from "@/lib/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const headers = [
    "Order Number",
    "Date",
    "Customer",
    "Email",
    "Currency",
    "Charged Total (Minor)",
    "Base Total USD",
    "Discount USD",
    "Shipping USD",
    "Duty Mode",
    "Payment Status",
    "Fulfillment Status",
    "Carrier",
    "Tracking Number",
    "Items",
  ];

  const rows = orders.map((o) =>
    [
      o.orderNumber,
      o.createdAt.toISOString(),
      o.customerName,
      o.email,
      o.currencyCode,
      o.chargedTotalMinor,
      (o.baseTotalMinor / 100).toFixed(2),
      (o.baseDiscountMinor / 100).toFixed(2),
      (o.baseShippingMinor / 100).toFixed(2),
      o.dutyMode,
      o.paymentStatus,
      o.fulfillmentStatus,
      o.carrier ?? "",
      o.trackingNumber ?? "",
      o.items.map((i) => `${i.quantity}x ${i.sku}`).join(" | "),
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [headers.map(csvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="luxe-tresses-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

