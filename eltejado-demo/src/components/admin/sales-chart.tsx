"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatEUR, formatEURRound } from "@/lib/money";

type Point = { day: string; revenue: number; orders: number };

const dayFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });

export function SalesChart({ data }: { data: Point[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label={`Ventas de los últimos ${data.length} días`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f7a600" stopOpacity={0.45} />
              <stop offset="1" stopColor="#f7a600" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#d5deeb" strokeDasharray="3 4" vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={(d: string) => dayFmt.format(new Date(d))}
            tick={{ fill: "#3c4b66", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "#d5deeb" }}
            minTickGap={24}
          />
          <YAxis tickFormatter={(v: number) => formatEURRound(v)} tick={{ fill: "#3c4b66", fontSize: 12 }} tickLine={false} axisLine={false} width={72} />
          <Tooltip
            formatter={(v) => [formatEUR(Number(v)), "Ventas"]}
            labelFormatter={(d) => dayFmt.format(new Date(String(d)))}
            contentStyle={{ borderRadius: 12, border: "1px solid #d5deeb" }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#e08f00" strokeWidth={2} fill="url(#rev)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
