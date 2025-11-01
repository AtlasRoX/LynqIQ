"use client"

import type { Product, Sale, Customer, Cost } from "@/lib/types"

interface CSVResult {
  type: "products" | "sales" | "customers" | "costs"
  data: any[]
  errors: string[]
}

export class CSVParser {
  static parseCSV(content: string): string[][] {
    const lines = content.split("\n").filter((line) => line.trim())
    return lines.map((line) => {
      // Handle quoted fields
      const fields: string[] = []
      let current = ""
      let inQuotes = false

      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        const nextChar = line[i + 1]

        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === "," && !inQuotes) {
          fields.push(current.trim().replace(/^"|"$/g, ""))
          current = ""
        } else {
          current += char
        }
      }

      if (current) {
        fields.push(current.trim().replace(/^"|"$/g, ""))
      }

      return fields
    })
  }

  static detectType(headers: string[]): "products" | "sales" | "customers" | "costs" | null {
    const headerLower = headers.map((h) => h.toLowerCase())

    if (headerLower.includes("name") && headerLower.includes("sku") && headerLower.includes("price")) {
      return "products"
    }
    if (headerLower.includes("customerid") && (headerLower.includes("productid") || headerLower.includes("quantity"))) {
      return "sales"
    }
    if (headerLower.includes("email") && headerLower.includes("company")) {
      return "customers"
    }
    if (headerLower.includes("category") && headerLower.includes("amount") && headerLower.includes("description")) {
      return "costs"
    }

    return null
  }

  static parseProducts(rows: string[][]): Product[] {
    const [headers, ...data] = rows
    const headerLower = headers.map((h) => h.toLowerCase())

    const nameIdx = headerLower.findIndex((h) => h.includes("name"))
    const skuIdx = headerLower.findIndex((h) => h.includes("sku"))
    const costIdx = headerLower.findIndex((h) => h.includes("cost"))
    const priceIdx = headerLower.findIndex((h) => h.includes("price"))
    const categoryIdx = headerLower.findIndex((h) => h.includes("category"))

    return data
      .filter((row) => row[nameIdx]?.trim())
      .map((row) => ({
        id: `prod-${Date.now()}-${Math.random()}`,
        name: row[nameIdx] || "Unknown",
        sku: row[skuIdx] || "",
        cost: Number.parseFloat(row[costIdx]) || 0,
        price: Number.parseFloat(row[priceIdx]) || 0,
        category: row[categoryIdx] || "General",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }))
  }

  static parseSales(rows: string[][]): Sale[] {
    const [headers, ...data] = rows
    const headerLower = headers.map((h) => h.toLowerCase())

    const custIdx = headerLower.findIndex((h) => h.includes("customer"))
    const prodIdx = headerLower.findIndex((h) => h.includes("product"))
    const qtyIdx = headerLower.findIndex((h) => h.includes("quantity"))
    const priceIdx = headerLower.findIndex((h) => h.includes("price"))
    const totalIdx = headerLower.findIndex((h) => h.includes("total"))

    return data
      .filter((row) => row[custIdx]?.trim() && row[prodIdx]?.trim())
      .map((row) => ({
        id: `sale-${Date.now()}-${Math.random()}`,
        customerId: row[custIdx] || "",
        productId: row[prodIdx] || "",
        quantity: Number.parseInt(row[qtyIdx]) || 1,
        unitPrice: Number.parseFloat(row[priceIdx]) || 0,
        totalAmount: Number.parseFloat(row[totalIdx]) || 0,
        saleDate: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }))
  }

  static parseCustomers(rows: string[][]): Customer[] {
    const [headers, ...data] = rows
    const headerLower = headers.map((h) => h.toLowerCase())

    const nameIdx = headerLower.findIndex((h) => h.includes("name"))
    const emailIdx = headerLower.findIndex((h) => h.includes("email"))
    const phoneIdx = headerLower.findIndex((h) => h.includes("phone"))
    const companyIdx = headerLower.findIndex((h) => h.includes("company"))

    return data
      .filter((row) => row[nameIdx]?.trim())
      .map((row) => ({
        id: `cust-${Date.now()}-${Math.random()}`,
        name: row[nameIdx] || "Unknown",
        email: row[emailIdx] || "",
        phone: row[phoneIdx] || "",
        company: row[companyIdx] || "",
        totalSpent: 0,
        totalOrders: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }))
  }

  static parseCosts(rows: string[][]): Cost[] {
    const [headers, ...data] = rows
    const headerLower = headers.map((h) => h.toLowerCase())

    const catIdx = headerLower.findIndex((h) => h.includes("category"))
    const amtIdx = headerLower.findIndex((h) => h.includes("amount"))
    const descIdx = headerLower.findIndex((h) => h.includes("description"))

    return data
      .filter((row) => row[amtIdx]?.trim())
      .map((row) => ({
        id: `cost-${Date.now()}-${Math.random()}`,
        category: (row[catIdx] || "other") as "product" | "marketing" | "operations" | "other",
        amount: Number.parseFloat(row[amtIdx]) || 0,
        description: row[descIdx] || "Imported cost",
        date: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }))
  }

  static async importFromFile(file: File): Promise<CSVResult> {
    const content = await file.text()
    const rows = this.parseCSV(content)

    if (rows.length < 2) {
      return { type: "products", data: [], errors: ["Invalid CSV: requires headers and at least one row"] }
    }

    const headers = rows[0]
    const type = this.detectType(headers)

    if (!type) {
      return {
        type: "products",
        data: [],
        errors: [
          "Could not detect CSV type. Ensure it contains proper headers for products, sales, customers, or costs.",
        ],
      }
    }

    try {
      let data: any[] = []

      switch (type) {
        case "products":
          data = this.parseProducts(rows)
          break
        case "sales":
          data = this.parseSales(rows)
          break
        case "customers":
          data = this.parseCustomers(rows)
          break
        case "costs":
          data = this.parseCosts(rows)
          break
      }

      return { type, data, errors: [] }
    } catch (error) {
      return {
        type,
        data: [],
        errors: [error instanceof Error ? error.message : "Unknown parsing error"],
      }
    }
  }
}
