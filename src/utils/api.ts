import { mockApi } from '../services/mockApi';

/**
 * Mock API client that mimics axios interface
 * Routes all API calls to mockApi methods
 * 
 * This replaces the original axios-based implementation with mock data calls
 * to make the demo application fully functional without a backend
 */

// Define response interface
interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

// Create axios-like interface for apiClient
export const apiClient = {
  /**
   * POST request handler - routes to appropriate mockApi method based on URL
   */
  async post<T = any>(url: string, payload?: any): Promise<ApiResponse<T>> {
    try {
      const data = await routePostRequest<T>(url, payload);
      return {
        data,
        status: 200,
        statusText: 'OK'
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * GET request handler - routes to appropriate mockApi method based on URL
   */
  async get<T = any>(url: string): Promise<ApiResponse<T>> {
    try {
      const data = await routeGetRequest<T>(url);
      return {
        data,
        status: 200,
        statusText: 'OK'
      };
    } catch (error) {
      throw error;
    }
  }
};

/**
 * Route POST requests to appropriate mockApi methods
 */
async function routePostRequest<T>(url: string, payload: any = {}): Promise<T> {
  // Normalize URL - remove query params
  const baseUrl = url.split('?')[0];

  // ============================================================================
  // Authentication endpoints
  // ============================================================================
  if (baseUrl.includes('/api/users/login') || baseUrl.includes('/login')) {
    const result = await mockApi.login(payload.username, payload.password);
    return result as T;
  }

  if (baseUrl.includes('/api/users/register')) {
    // Mock user registration - in demo mode just return success
    return {
      message: 'User registered successfully',
      username: payload.username
    } as T;
  }

  if (baseUrl.includes('/api/users/admin/view')) {
    // Mock admin view users - return demo users
    const users = [
      { username: 'admin', role: 'admin', permissions: ['dashboard', 'inventory', 'production', 'grn', 'dispatch', 'reports', 'costing', 'admin'] },
      { username: 'manager', role: 'manager', permissions: ['dashboard', 'inventory', 'production', 'grn', 'dispatch', 'reports', 'costing'] },
      { username: 'store', role: 'store', permissions: ['dashboard', 'inventory', 'grn'] }
    ];
    return { users, message: 'Users retrieved successfully' } as T;
  }

  if (baseUrl.includes('/api/users/update-permissions')) {
    return { message: 'Permissions updated successfully' } as T;
  }

  if (baseUrl.includes('/api/users/admin/update')) {
    return { message: 'Admin password updated successfully' } as T;
  }

  // ============================================================================
  // Inventory/Stock endpoints
  // ============================================================================
  if (baseUrl.includes('/api/stock/inventory') || baseUrl.includes('/api/stock/list')) {
    const inventory = await mockApi.getInventory();
    // Return inventory in the format expected by the frontend
    return inventory.map(item => ({
      item_id: item.id,
      name: item.name,
      quantity: item.available,
      defective: item.defectiveQuantity || 0,
      total_quantity: item.quantity,
      unit: item.unit,
      cost_per_unit: item.cost,
      gst: item.gst,
      gst_percentage: item.gst,
      gst_amount: item.gst_amount,
      total_cost: item.total_cost,
      total_cost_without_gst: item.cost * item.available,
      stock_limit: item.minStockLimit,
      group_id: item.group_id,
      created_at: item.created_at,
      updated_at: item.updated_at
    })) as T;
  }

  if (baseUrl.includes('/api/stock/create')) {
    // Create new material
    const newMaterial = {
      id: `MAT${Date.now()}`,
      name: payload.name,
      quantity: payload.quantity || 0,
      unit: payload.unit || 'pcs',
      cost: payload.cost_per_unit || 0,
      available: payload.quantity || 0,
      minStockLimit: payload.stock_limit || 0,
      defectiveQuantity: payload.defective || 0,
      gst: payload.gst || 0,
      gst_amount: (payload.cost_per_unit || 0) * ((payload.gst || 0) / 100),
      total_cost: (payload.cost_per_unit || 0) * (1 + (payload.gst || 0) / 100),
      group_id: payload.group_id || 'GRP001',
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };
    await mockApi.addMaterial(newMaterial);
    return { message: 'Stock created successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/delete')) {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);
    if (material) {
      await mockApi.removeMaterial(material.id);
    }
    return { message: 'Stock deleted successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/add-quantity')) {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);
    if (material) {
      await mockApi.updateStock(material.id, payload.quantity || 0);
    }
    return { message: 'Stock quantity added successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/subtract-quantity')) {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);
    if (material) {
      await mockApi.updateStock(material.id, -(payload.quantity || 0));
    }
    return { message: 'Stock quantity subtracted successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/add-defective')) {
    // Mock defective handling
    return { message: 'Defective quantity added successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/subtract-defective')) {
    // Mock defective handling
    return { message: 'Defective quantity subtracted successfully.' } as T;
  }

  if (baseUrl.includes('/api/stock/opening-stock')) {
    const today = new Date().toISOString().split('T')[0];
    const inventory = await mockApi.getInventory();
    const stockData = {
      date: today,
      materials: inventory.map(item => ({
        materialId: item.id,
        materialName: item.name,
        quantity: item.available,
        unit: item.unit,
        cost: item.cost
      })),
      savedBy: payload.username,
      savedAt: new Date().toISOString()
    };
    await mockApi.saveOpeningStock(today, stockData);
    return {
      message: 'Opening stock saved successfully',
      report_date: today,
      timestamp: new Date().toISOString(),
      aggregate_opening_qty: inventory.reduce((sum, item) => sum + item.available, 0),
      aggregate_opening_amount: inventory.reduce((sum, item) => sum + (item.available * item.cost), 0)
    } as T;
  }

  if (baseUrl.includes('/api/stock/closing-stock')) {
    const today = new Date().toISOString().split('T')[0];
    const inventory = await mockApi.getInventory();
    const stockData = {
      date: today,
      materials: inventory.map(item => ({
        materialId: item.id,
        materialName: item.name,
        quantity: item.available,
        unit: item.unit,
        cost: item.cost
      })),
      savedBy: payload.username,
      savedAt: new Date().toISOString()
    };
    await mockApi.saveClosingStock(today, stockData);
    return { message: 'Closing stock saved successfully' } as T;
  }

  // ============================================================================
  // Group endpoints
  // ============================================================================
  if (baseUrl.includes('/api/stock/groups/create')) {
    // Mock group creation
    return { message: 'Group created successfully', group_id: `GRP${Date.now()}` } as T;
  }

  if (baseUrl.includes('/api/stock/groups/delete')) {
    // Mock group deletion
    return { message: 'Group deleted successfully' } as T;
  }

  // ============================================================================
  // Description/Remarks endpoints
  // ============================================================================
  if (baseUrl.includes('/api/stock/descriptions/create')) {
    return { message: 'Description saved successfully' } as T;
  }

  if (baseUrl.includes('/api/stock/descriptions/get')) {
    return { description: 'Sample description', username: 'admin', created_at: new Date().toISOString() } as T;
  }

  if (baseUrl.includes('/api/stock/descriptions/list')) {
    return [] as T;
  }

  // ============================================================================
  // Product endpoints
  // ============================================================================
  if (baseUrl.includes('/api/stock/products/list') || baseUrl.includes('/api/production/list')) {
    const products = await mockApi.getProducts();
    // Return products in the format expected by the frontend
    return products.map(p => ({
      product_id: p.id,
      product_name: p.name,
      inventory: p.inventory,
      max_produce: p.maxProduce,
      original_max_produce: p.originalMaxProduce,
      production_cost_total: p.productionCostTotal,
      production_cost_breakdown: p.productionCostBreakdown,
      stock_needed: p.stockNeeded,
      created_at: p.createdAt,
      wastage_amount: p.wastageAmount,
      wastage_percent: p.wastagePercent,
      labour_cost: p.labourCost,
      transport_cost: p.transportCost,
      other_cost: p.otherCost,
      total_cost: p.totalCost
    })) as T;
  }

  if (baseUrl.includes('/api/production/create')) {
    // Create new product
    const newProduct = {
      id: `PROD${Date.now()}`,
      name: payload.product_name,
      inventory: 0,
      maxProduce: 0,
      originalMaxProduce: 0,
      productionCostTotal: payload.production_cost_total || 0,
      productionCostBreakdown: payload.production_cost_breakdown || {},
      stockNeeded: payload.stock_needed || {},
      createdAt: new Date().toISOString(),
      materials: payload.materials || [],
      wastageAmount: payload.wastage_amount || 0,
      wastagePercent: payload.wastage_percent || 0,
      labourCost: payload.labour_cost || 0,
      transportCost: payload.transport_cost || 0,
      otherCost: payload.other_cost || 0,
      totalCost: payload.total_cost || 0,
      groupChain: {}
    };
    await mockApi.addProduct(newProduct);
    return { message: 'Product created successfully', product_id: newProduct.id } as T;
  }

  if (baseUrl.includes('/api/production/alter')) {
    return { message: 'Product components altered successfully' } as T;
  }

  if (baseUrl.includes('/api/production/push')) {
    const result = await mockApi.createProduction(
      payload.product_id,
      payload.quantity,
      payload.username,
      payload.production_cost_per_unit || 0
    );
    return result as T;
  }

  if (baseUrl.includes('/api/production/undo')) {
    const result = await mockApi.undoProduction(payload.push_id, payload.username);
    return result as T;
  }

  // ============================================================================
  // Report endpoints
  // ============================================================================
  if (baseUrl.includes('/api/reports/production/summary/monthly')) {
    const production = await mockApi.getProduction();
    const month = payload.month || new Date().toISOString().slice(0, 7);
    
    // Filter production for the month
    const monthlyProduction = production.filter(p => p.createdAt.startsWith(month));
    
    // Aggregate by product
    const productSummary = new Map<string, { product_id: string; product_name: string; total_quantity: number }>();
    monthlyProduction.forEach(p => {
      const existing = productSummary.get(p.productId);
      if (existing) {
        existing.total_quantity += p.quantityProduced;
      } else {
        productSummary.set(p.productId, {
          product_id: p.productId,
          product_name: p.productName,
          total_quantity: p.quantityProduced
        });
      }
    });
    
    return {
      month,
      summary: Array.from(productSummary.values()),
      total: monthlyProduction.reduce((sum, p) => sum + p.quantityProduced, 0)
    } as T;
  }

  // ============================================================================
  // GRN endpoints
  // ============================================================================
  if (baseUrl.includes('/api/grn/create')) {
    const grnRecord = {
      id: `GRN${Date.now()}`,
      grnNumber: payload.billNumber,
      date: payload.date,
      supplierId: '',
      supplierName: payload.supplierName,
      materialId: '',
      materialName: payload.rawMaterial,
      quantity: payload.receivedQuantity,
      unit: '',
      rate: payload.costing,
      gst: payload.taxPercentage,
      totalAmount: payload.totalAmount,
      createdBy: payload.username || 'admin',
      createdAt: new Date().toISOString(),
      invoiceNumber: payload.billNumber,
      remarks: payload.tallyReference
    };
    await mockApi.createGRN(grnRecord);
    return {
      message: 'GRN created successfully',
      grnId: grnRecord.id,
      ...payload
    } as T;
  }

  // ============================================================================
  // Undo/Admin endpoints
  // ============================================================================
  if (baseUrl.includes('/api/undo/admin/delete-transactions')) {
    await mockApi.resetDemoData();
    return { message: 'All transactions deleted successfully' } as T;
  }

  // ============================================================================
  // Default - unknown endpoint
  // ============================================================================
  console.warn(`[MockAPI] Unknown POST endpoint: ${url}`, payload);
  return {} as T;
}

/**
 * Route GET requests to appropriate mockApi methods
 */
async function routeGetRequest<T>(url: string): Promise<T> {
  const baseUrl = url.split('?')[0];

  if (baseUrl.includes('/api/stock/inventory')) {
    const inventory = await mockApi.getInventory();
    return inventory as T;
  }

  if (baseUrl.includes('/api/products')) {
    const products = await mockApi.getProducts();
    return products as T;
  }

  console.warn(`[MockAPI] Unknown GET endpoint: ${url}`);
  return {} as T;
}

/**
 * Route API requests to mockApi methods based on operation code
 * This replaces the original axios-based implementation with mock data calls
 * Requirements: 1.1, 1.2, 1.3
 */
export async function makeApiRequest<T = any>(
  payload: Record<string, any>
): Promise<T> {
  const operation = payload.operation;

  try {
    // Route operations to appropriate mockApi methods
    switch (operation) {
      // Authentication operations
      case 'LoginUser':
        return await mockApi.login(payload.username, payload.password) as T;

      // Report operations
      case 'GetDailyReport':
        return {
          date: payload.report_date,
          username: payload.username,
          production: [],
          consumption: [],
          dispatch: []
        } as T;

      case 'GetWeeklyReport':
        return {
          startDate: payload.start_date,
          endDate: payload.end_date,
          username: payload.username,
          production: [],
          consumption: [],
          dispatch: []
        } as T;

      case 'GetMonthlyReport':
        return {
          month: payload.month,
          username: payload.username,
          production: [],
          consumption: [],
          dispatch: []
        } as T;

      // Inventory operations
      case 'GetInventory':
        return await mockApi.getInventory() as T;

      case 'UpdateStock':
        await mockApi.updateStock(payload.materialId, payload.quantity);
        return { success: true } as T;

      case 'AddMaterial':
        await mockApi.addMaterial(payload.material);
        return { success: true } as T;

      // Production operations
      case 'CreateProduction':
        return await mockApi.createProduction(
          payload.productId,
          payload.quantity,
          payload.username,
          payload.productionCostPerUnit
        ) as T;

      case 'GetProductionHistory':
        return await mockApi.getProductionHistory(payload.date) as T;

      case 'UndoProduction':
        return await mockApi.undoProduction(payload.pushId, payload.username) as T;

      // GRN operations
      case 'CreateGRN':
        await mockApi.createGRN(payload.grn);
        return { success: true } as T;

      case 'GetGRNHistory':
        return await mockApi.getGRNHistory(payload.startDate, payload.endDate) as T;

      // Dispatch operations
      case 'CreateDispatch':
        await mockApi.createDispatch(payload.dispatch);
        return { success: true } as T;

      case 'GetDispatchHistory':
        return await mockApi.getDispatchHistory(payload.startDate, payload.endDate) as T;

      // Product operations
      case 'GetProducts':
        return await mockApi.getProducts() as T;

      case 'AddProduct':
        await mockApi.addProduct(payload.product);
        return { success: true } as T;

      // Supplier operations
      case 'GetSuppliers':
        return await mockApi.getSuppliers() as T;

      case 'AddSupplier':
        await mockApi.addSupplier(payload.supplier);
        return { success: true } as T;

      // Costing operations
      case 'GetCostings':
        return await mockApi.getCostings() as T;

      case 'CreateCosting':
        await mockApi.createCosting(payload.costing);
        return { success: true } as T;

      case 'DeleteCosting':
        await mockApi.deleteCosting(payload.costingId);
        return { success: true } as T;

      // Opening/Closing Stock operations
      case 'GetOpeningStock':
        return await mockApi.getOpeningStock(payload.date) as T;

      case 'SaveOpeningStock':
        await mockApi.saveOpeningStock(payload.date, payload.data);
        return { success: true } as T;

      case 'GetClosingStock':
        return await mockApi.getClosingStock(payload.date) as T;

      case 'SaveClosingStock':
        await mockApi.saveClosingStock(payload.date, payload.data);
        return { success: true } as T;

      // Admin operations
      case 'ResetDemoData':
        await mockApi.resetDemoData();
        return { success: true } as T;

      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Handle API errors from mockApi
 */
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

/**
 * Login user using mockApi
 */
export async function loginUser(username: string, password: string): Promise<any> {
  try {
    const response = await makeApiRequest({
      operation: 'LoginUser',
      username: username.trim(),
      password: password.trim()
    });
    return response;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetch report data using mockApi
 */
export async function fetchReportData(reportType: string, user: { username: string }, date?: string, month?: string) {
  let payload;

  switch (reportType) {
    case 'daily':
      payload = {
        operation: "GetDailyReport",
        report_date: date,
        username: user.username
      };
      break;
    case 'weekly':
      payload = {
        operation: "GetWeeklyReport",
        start_date: date,
        end_date: date,
        username: user.username
      };
      break;
    case 'monthly':
      payload = {
        operation: "GetMonthlyReport",
        month: month,
        username: user.username
      };
      break;
    default:
      throw new Error('Invalid report type');
  }

  return makeApiRequest(payload);
}
