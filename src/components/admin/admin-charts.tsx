"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#181615", "#8A6B44", "#B89B72", "#5F564D", "#2F5D46", "#7D6951"];

export function AdminCharts({
  revenueByCurrency,
  ordersByStatus,
}: {
  revenueByCurrency: Array<{ currency: string; revenueUsd: number }>;
  ordersByStatus: Array<{ status: string; count: number }>;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="border border-[#E2D9CD] bg-white p-6 lg:col-span-7">
        <h2 className="font-serif text-2xl text-[#181615]">Revenue by Market Currency (USD eq.)</h2>
        <p className="text-xs text-[#5F564D]">Canonical USD base revenue across international orders</p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByCurrency}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE1D5" />
              <XAxis dataKey="currency" tick={{ fontSize: 12, fill: "#5F564D" }} />
              <YAxis tick={{ fontSize: 12, fill: "#5F564D" }} />
              <Tooltip
                formatter={(value) => [`$${Number(value).toLocaleString()}`, "Revenue (USD eq.)"]}
                contentStyle={{ background: "#181615", border: "none", color: "#FAF8F5", fontSize: 12 }}
              />
              <Bar dataKey="revenueUsd" fill="#8A6B44" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border border-[#E2D9CD] bg-white p-6 lg:col-span-5">
        <h2 className="font-serif text-2xl text-[#181615]">Fulfilment Pipeline</h2>
        <p className="text-xs text-[#5F564D]">Live orders grouped by operational stage</p>
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={ordersByStatus}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={86}
                paddingAngle={3}
              >
                {ordersByStatus.map((entry, idx) => (
                  <Cell key={entry.status} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#181615", border: "none", color: "#FAF8F5", fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] text-[#4C443C]">
          {ordersByStatus.map((s, idx) => (
            <span key={s.status} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
              {s.status} ({s.count})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

