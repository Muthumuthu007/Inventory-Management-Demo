/**
 * Mock Data Type Definitions for Mattress ERP Demo Mode
 * 
 * This file contains all TypeScript interface definitions for mock data structures
 * used throughout the demo application. These types match the original API response
 * structures to ensure compatibility with existing components.
 */

// ============================================================================
// Core Data Models
// ============================================================================

/**
 * Supplier information
 */
export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  address: string;
  gst: string;
  createdAt: string;
  createdBy?: string;
}

/**
 * Raw Material with inventory tracking
 */
export interface RawMaterial {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
  available: number;
  minStockLimit: number;
  defectiveQuantity: number;
  gst: number;
  gst_amount: number;
  total_cost: number;
  group_id: string;
  updated_at: string;
  created_at: string;
}

/**
 * Material in a product's bill of materials
 */
export interface ProductMaterial {
  materialName: string;
  materialId?: string;
  quantity: number;
  groupChain: string[];
}

/**
 * Product definition with costing information
 */
export interface Product {
  id: string;
  name: string;
  inventory: number;
  maxProduce: number;
  originalMaxProduce: number;
  productionCostTotal: number;
  productionCostBreakdown: Record<string, number>;
  stockNeeded: Record<string, number>;
  createdAt: string;
  materials: ProductMaterial[];
  wastageAmount: number;
  wastagePercent: number;
  labourCost: number;
  transportCost: number;
  otherCost: number;
  totalCost: number;
  groupChain: Record<string, string>;
}

/**
 * Goods Receipt Note - records material receipts from suppliers
 */
export interface GRNRecord {
  id: string;
  grnNumber: string;
  date: string;
  supplierId: string;
  supplierName: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  rate: number;
  gst: number;
  totalAmount: number;
  createdBy: string;
  createdAt: string;
  invoiceNumber?: string;
  remarks?: string;
}

/**
 * Production record
 */
export interface ProductionRecord {
  id: string;
  productId: string;
  productName: string;
  quantityProduced: number;
  productionCostPerUnit: number;
  totalProductionCost: number;
  status: 'Completed';
  createdBy: string;
  createdAt: string;
  materialConsumption: MaterialConsumption[];
}

/**
 * Material consumed in production
 */
export interface MaterialConsumption {
  materialId: string;
  materialName: string;
  quantityConsumed: number;
  unit: string;
  costPerUnit: number;
  totalCost: number;
}

/**
 * Dispatch record for finished goods
 */
export interface DispatchRecord {
  id: string;
  dispatchNumber: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  destination: string;
  vehicleNumber: string;
  driverName: string;
  driverContact?: string;
  dispatchedBy: string;
  createdAt: string;
  remarks?: string;
}

/**
 * Costing record with dimension-based calculations
 */
export interface CostingRecord {
  id: string;
  productName: string;
  length: number;
  width: number;
  height: number;
  materials: CostingMaterial[];
  totalCost: number;
  createdBy: string;
  createdAt: string;
  notes?: string;
}

/**
 * Material in a costing calculation
 */
export interface CostingMaterial {
  materialId: string;
  materialName: string;
  calculatedQuantity: number;
  manualQuantity?: number;
  unit: string;
  unitCost: number;
  totalCost: number;
}

/**
 * Opening or Closing Stock data for a specific date
 */
export interface StockData {
  date: string;
  materials: StockMaterial[];
  products: StockProduct[];
  totalMaterialValue: number;
  totalProductValue: number;
  totalValue: number;
  savedBy: string;
  savedAt: string;
}

/**
 * Material quantity in stock data
 */
export interface StockMaterial {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  cost: number;
  totalValue: number;
}

/**
 * Product quantity in stock data
 */
export interface StockProduct {
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
}

// ============================================================================
// User and Authentication Models
// ============================================================================

/**
 * Demo user account
 */
export interface DemoUser {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  permissions: Permission[];
  fullName: string;
  email: string;
  createdAt: string;
}

/**
 * User roles in the system
 */
export type UserRole = 'admin' | 'manager' | 'store' | 'user';

/**
 * Permission modules
 */
export type Permission = 
  | 'admin'
  | 'dashboard'
  | 'inventory'
  | 'production'
  | 'costing'
  | 'grn'
  | 'reports'
  | 'suppliers'
  | 'users'
  | 'dispatch'
  | 'opening_stock'
  | 'closing_stock';

/**
 * Login response
 */
export interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    username: string;
    role: UserRole;
    permissions: Permission[];
    fullName: string;
  };
  message?: string;
}

// ============================================================================
// Report Models
// ============================================================================

/**
 * Daily report data structure
 */
export interface DailyReportData {
  report_period: {
    start_date: string;
    end_date: string;
  };
  items: DailyReportItem[];
  group_summary: DailyReportGroupSummary[];
  transactions: {
    [date: string]: {
      operations: DailyReportTransaction[];
    };
  };
}

/**
 * Daily report item (material or product)
 */
export interface DailyReportItem {
  description: string;
  rate: number;
  opening_stock_qty: number;
  opening_stock_amount: number;
  inward_qty: number;
  inward_amount: number;
  consumption_qty: number;
  consumption_amount: number;
  balance_qty: number;
  balance_amount: number;
  group_id: string | null;
  group_name: string;
}

/**
 * Summary by group in daily report
 */
export interface DailyReportGroupSummary {
  description: string;
  opening_stock_qty: number;
  opening_stock_amount: number;
  inward_qty: number;
  inward_amount: number;
  consumption_qty: number;
  consumption_amount: number;
  balance_qty: number;
  balance_amount: number;
}

/**
 * Transaction in daily report
 */
export interface DailyReportTransaction {
  transaction_id: string;
  date: string;
  operation: string;
  details: Record<string, any>;
  timestamp: string;
}

/**
 * Weekly report data structure
 */
export interface WeeklyReportData {
  report_period: {
    start_date: string;
    end_date: string;
  };
  overall_stock_summary: StockSummary;
  daily_report: {
    [date: string]: {
      stock_summary: StockSummary;
      transactions: Transaction[];
    };
  };
}

/**
 * Monthly report data structure
 */
export interface MonthlyReportData {
  report_period: {
    year: number;
    month: number;
    start_date: string;
    end_date: string;
  };
  overall_stock_summary: StockSummary;
  daily_report: {
    [date: string]: {
      stock_summary: StockSummary;
      transactions: Transaction[];
    };
  };
}

/**
 * Stock summary for reports
 */
export interface StockSummary {
  opening_stock_qty: number;
  opening_stock_amount: number;
  consumption_qty: number;
  consumption_amount: number;
  closing_stock_qty: number;
  closing_stock_amount: number;
}

/**
 * Transaction record
 */
export interface Transaction {
  operation_type: string;
  transaction_id: string;
  date: string;
  details: TransactionDetails;
  timestamp: string;
}

/**
 * Transaction details
 */
export interface TransactionDetails {
  new_total?: number;
  quantity_subtracted?: number;
  item_id: string;
  username: string;
  new_defective?: number;
  defective_added?: number;
  available_quantity?: number;
  quantity?: number;
  total_cost?: number;
  cost_per_unit?: number;
  defective?: number;
  stock_limit?: number;
}

// ============================================================================
// API Response Models
// ============================================================================

/**
 * Production operation response
 */
export interface ProductionResponse {
  message: string;
  push_id?: string;
  product_id?: string;
  quantity_produced?: number;
  production_cost_per_unit?: number;
  total_production_cost?: number;
  total_cost?: number;
  can_produce?: boolean;
  max_produce?: number;
  reason?: string;
  insufficient_materials?: InsufficientMaterial[];
  status?: string;
}

/**
 * Insufficient material information
 */
export interface InsufficientMaterial {
  material_id: string;
  material_name: string;
  required_per_unit: number;
  available_stock: number;
  shortage: number;
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Date range filter
 */
export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/**
 * Sort parameters
 */
export interface SortParams {
  field: string;
  direction: 'asc' | 'desc';
}

/**
 * Filter and sort options for data queries
 */
export interface QueryOptions {
  filter?: Record<string, any>;
  sort?: SortParams;
  pagination?: PaginationParams;
  dateRange?: DateRangeFilter;
}

// ============================================================================
// Mock Data Generation Helpers
// ============================================================================

/**
 * Configuration for generating historical data
 */
export interface HistoricalDataConfig {
  days: number;
  minRecordsPerDay: number;
  maxRecordsPerDay: number;
}

/**
 * Material calculation rule for costing
 */
export interface MaterialCalculationRule {
  materialType: string;
  formula: (length: number, width: number, height: number) => number;
  unit: string;
  description: string;
}

/**
 * Material group definition
 */
export interface MaterialGroup {
  id: string;
  name: string;
  parentId: string | null;
  level: number;
}
