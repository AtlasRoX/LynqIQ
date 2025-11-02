// Core business data types for LynqIQ

export interface Product {
  id: string
  name: string
  sku: string
  cost: number // Cost per unit
  price: number // Selling price per unit
  category: string
  description?: string
  imageUrl?: string
  createdAt: number
  updatedAt: number
}

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  city?: string
  country?: string
  totalSpent: number
  totalOrders: number
  lastPurchaseDate?: number
  createdAt: number
  updatedAt: number
}

export interface Sale {
  id: string
  customerId: string
  productId: string
  quantity: number
  unitPrice: number
  totalAmount: number
  status: "completed" | "returned" | "cancelled"
  notes?: string
  saleDate: number
  createdAt: number
  updatedAt: number
}

export interface Cost {
  id: string
  category: "product" | "marketing" | "operations" | "other"
  amount: number
  description: string
  date: number
  createdAt: number
  updatedAt: number
}

export interface BusinessMetrics {
  totalRevenue: number
  totalCosts: number
  profit: number
  profitMargin: number
  roi: number
  healthScore: number
  totalProducts: number
  totalCustomers: number
  totalSales: number
  averageOrderValue: number
  bestProductName: string
  anomalyRate: number
  expenseByProfitAnalysis: {
    highProfitExpense: number
    mediumProfitExpense: number
    lowProfitExpense: number
  }
}

export interface AnomalyAlert {
  id: string
  type: "price_anomaly" | "sales_drop" | "loss_making" | "inventory_risk" | "low_margin" | "weekend_dip" | "increasing_cost" | "high_return_rate"
  productId?: string
  severity: "low" | "medium" | "high"
  message: string
  data: Record<string, any>
  createdAt: number
  dismissed?: boolean
}

export interface ProductPerformance {
  productId: string
  productName: string
  revenue: number
  unitsSold: number
  avgPrice: number
  totalCost: number
  profit: number
  profitMargin: number
  isLossMaking: boolean
  trend: "up" | "down" | "stable"
  velocity: number // Sales per day
}

export interface RiskScore {
  productId: string
  overallRisk: number // 0-100
  pricingRisk: number
  demandRisk: number
  marginRisk: number
  inventoryRisk?: number
}

export interface AnalyticsData {
  timestamp: number
  revenue: number
  costs: number
  profit: number
  unitsSold: number
  activeCustomers: number
}

export interface ProSettings {
  cachePrompts: boolean
  coachTone: "formal" | "casual" | "technical"
  insightFrequency: "daily" | "weekly" | "real-time"
  enableFraudDetection: boolean
  enableForecasting: boolean
  createdAt: number
  updatedAt: number
}

export interface CoachCard {
  id: string
  type: "insight" | "forecast" | "warning" | "opportunity" | "trend"
  title: string
  content: string
  severity?: "low" | "medium" | "high"
  metrics?: Record<string, any>
  recommendation?: string
  generatedAt: number
  isDismissed?: boolean
}

export interface BusinessQuestion {
  question: string
  answer: string
  confidence: number
  sources: string[]
  generatedAt: number
}

export interface FraudSignal {
  id: string
  type: "price_inconsistency" | "volume_spike" | "customer_anomaly" | "cost_leak"
  severity: "low" | "medium" | "high"
  message: string
  metadata: Record<string, any>
  detectedAt: number
}

export interface ComparativeInsight {
  metric: string
  currentValue: number
  previousValue: number
  change: number
  changePercent: number
  trend: "up" | "down" | "stable"
  aiInterpretation: string
  forecast30Day?: number
}

export interface Category {
  id: string;
  name: string;
}

