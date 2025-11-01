"use client"

import { useSales } from "@/lib/data/sales"
import { useProducts } from "@/lib/data/products"

export default function ProductLeaderboard() {
  const { sales } = useSales()
  const { products } = useProducts()

  // Calculate product performance
  const productPerformance = products
    .map((product) => {
      const productSales = sales.filter((s) => s.productId === product.id)
      const totalQuantity = productSales.reduce((sum, s) => sum + s.quantity, 0)
      const totalRevenue = productSales.reduce((sum, s) => sum + s.totalAmount, 0)

      return {
        id: product.id,
        name: product.name,
        quantity: totalQuantity,
        revenue: totalRevenue,
      }
    })
    .filter((p) => p.quantity > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  return (
    <div className="glass p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Top Products</h3>
      {productPerformance.length > 0 ? (
        <div className="space-y-3">
          {productPerformance.map((product, idx) => (
            <div key={product.id} className="flex items-center justify-between p-3 bg-card/40 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-foreground">{product.name}</p>
                <p className="text-xs text-muted-foreground">{product.quantity} sold</p>
              </div>
              <p className="font-bold text-accent">${product.revenue.toFixed(2)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No sales data yet</div>
      )}
    </div>
  )
}
