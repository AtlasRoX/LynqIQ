"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAdvancedAnalytics } from "@/lib/data/advanced-metrics"
import { Badge } from "@/components/ui/badge"

export function ProductPerformance() {
  const { performance, riskScores } = useAdvancedAnalytics()

  // Sort by revenue for bar chart
  const sortedByRevenue = [...performance].sort((a, b) => b.revenue - a.revenue).slice(0, 10)

  // Loss-making products
  const lossMaking = performance.filter((p) => p.isLossMaking)

  // Profit margin distribution
  const marginDistribution = [
    { range: "0-10%", count: performance.filter((p) => p.profitMargin >= 0 && p.profitMargin < 10).length },
    { range: "10-20%", count: performance.filter((p) => p.profitMargin >= 10 && p.profitMargin < 20).length },
    { range: "20-30%", count: performance.filter((p) => p.profitMargin >= 20 && p.profitMargin < 30).length },
    { range: "30%+", count: performance.filter((p) => p.profitMargin >= 30).length },
  ]

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"]

  return (
    <div className="space-y-6">
      {/* Revenue by Product */}
      <Card className="glass">
        <CardHeader>
          <CardTitle>Top Products by Revenue</CardTitle>
          <CardDescription>Top 10 performing products</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sortedByRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="productName" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
              <Bar dataKey="revenue" fill="hsl(var(--chart-1))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Profit Margin Distribution */}
      <Card className="glass">
        <CardHeader>
          <CardTitle>Profit Margin Distribution</CardTitle>
          <CardDescription>Products grouped by margin percentage</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row items-center gap-6">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={marginDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ range, count }) => `${range}: ${count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {COLORS.map((color, index) => (
                  <Cell key={`cell-${index}`} fill={color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 text-sm">
            {marginDistribution.map((item, idx) => (
              <div key={item.range} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                <span>{item.range}</span>
                <Badge variant="outline">{item.count}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Loss-Making Products Alert */}
      {lossMaking.length > 0 && (
        <Card className="glass border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Loss-Making Products</CardTitle>
            <CardDescription>{lossMaking.length} products are losing money</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lossMaking.map((product) => (
                <div key={product.productId} className="p-3 rounded-lg bg-muted/30 border border-destructive/20">
                  <p className="font-medium text-sm">{product.productName}</p>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <p>Revenue: ${product.revenue.toFixed(2)}</p>
                    <p>Cost: ${product.totalCost.toFixed(2)}</p>
                    <p className="text-destructive font-semibold">Loss: ${Math.abs(product.profit).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product Risk Scores */}
      <Card className="glass">
        <CardHeader>
          <CardTitle>Product Risk Assessment</CardTitle>
          <CardDescription>Overall risk scores for your products</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {riskScores.slice(0, 10).map((score) => {
              const product = performance.find((p) => p.productId === score.productId)
              return (
                <div key={score.productId} className="p-3 rounded-lg bg-muted/20 border border-border">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{product?.productName}</p>
                      <div className="text-xs text-muted-foreground mt-1">
                        Pricing: {score.pricingRisk} | Demand: {score.demandRisk} | Margin: {score.marginRisk}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                        <span className="font-bold text-sm">{score.overallRisk}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
