"use client"

import { useSales } from "@/lib/data/sales"
import { useProducts } from "@/lib/data/products"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function RevenueChart() {
  const { sales } = useSales()
  const { products } = useProducts()

  // Group sales by date and calculate daily revenue
  const chartData = sales.reduce(
    (acc, sale) => {
      const date = new Date(sale.saleDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
      const existing = acc.find((d) => d.date === date)
      if (existing) {
        existing.revenue += sale.totalAmount
      } else {
        acc.push({ date, revenue: sale.totalAmount })
      }
      return acc
    },
    [] as Array<{ date: string; revenue: number }>,
  )

  return (
    <div className="glass p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Revenue Trend</h3>
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis stroke="var(--muted-foreground)" dataKey="date" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: `1px solid var(--border)`,
              }}
            />
            <Line type="monotone" dataKey="revenue" stroke="var(--chart-1)" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center text-muted-foreground">
          No sales data yet. Start by adding sales records.
        </div>
      )}
    </div>
  )
}
