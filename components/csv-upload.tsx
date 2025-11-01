"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CSVParser } from "@/lib/utils/csv-parser"
import { useProducts } from "@/lib/data/products"
import { useSales } from "@/lib/data/sales"
import { useCustomers } from "@/lib/data/customers"
import { useCosts } from "@/lib/data/costs"

export function CSVUpload() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const { addProduct } = useProducts()
  const { addSale } = useSales()
  const { addCustomer } = useCustomers()
  const { addCost } = useCosts()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setMessage(null)

    try {
      const result = await CSVParser.importFromFile(file)

      if (result.errors.length > 0) {
        setMessage({ type: "error", text: result.errors.join(", ") })
        return
      }

      // Import data based on type
      let count = 0
      switch (result.type) {
        case "products":
          for (const product of result.data) {
            await addProduct(product)
            count++
          }
          break
        case "sales":
          for (const sale of result.data) {
            await addSale(sale)
            count++
          }
          break
        case "customers":
          for (const customer of result.data) {
            await addCustomer(customer)
            count++
          }
          break
        case "costs":
          for (const cost of result.data) {
            await addCost(cost)
            count++
          }
          break
      }

      setMessage({ type: "success", text: `Imported ${count} ${result.type} successfully` })
      e.target.value = ""
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Import failed" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle>Import Data</CardTitle>
        <CardDescription>Upload CSV files to import products, sales, customers, or costs</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-muted/50 transition disabled:opacity-50"
          />
          <Button disabled={loading}>{loading ? "Importing..." : "Import"}</Button>
        </div>

        {message && (
          <Alert variant={message.type === "error" ? "destructive" : "default"}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <div className="text-sm text-muted-foreground space-y-1">
          <p>CSV Format Examples:</p>
          <ul className="list-disc list-inside space-y-0.5 text-xs">
            <li>Products: name, sku, cost, price, category</li>
            <li>Sales: customerId, productId, quantity, unitPrice, totalAmount</li>
            <li>Customers: name, email, phone, company</li>
            <li>Costs: category, amount, description</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
