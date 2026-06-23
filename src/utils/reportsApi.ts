/**
 * Reports API - Mock data provider for report pages
 * 
 * This service provides mock data for all report pages in the demo application.
 * It replaces the backend API calls with locally generated mock data.
 */

import { mockApi } from '../services/mockApi';
import { format, startOfMonth, endOfMonth, parseISO, isWithinInterval, subDays } from 'date-fns';

/**
 * Helper function to filter production records by date range
 */
function filterByDateRange(records: any[], startDate: string, endDate: string): any[] {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999); // Include the entire end date
  
  return records.filter(record => {
    const recordDate = new Date(record.createdAt || record.date);
    return recordDate >= start && recordDate <= end;
  });
}

/**
 * Transform production records to dispatch report format
 */
function transformToDispatchFormat(records: any[]): any[] {
  return records.map(record => ({
    push_id: record.id,
    product_id: record.productId,
    product_name: record.productName,
    quantity_produced: record.quantityProduced,
    production_cost_per_unit: record.productionCostPerUnit,
    total_production_cost: record.totalProductionCost,
    stock_deductions: record.materialConsumption?.reduce((acc: any, mc: any) => {
      acc[mc.materialName] = mc.quantityConsumed;
      return acc;
    }, {}) || {},
    status: record.status || 'Active',
    username: record.createdBy,
    timestamp: record.createdAt,
  }));
}

/**
 * Generate summary from production records
 */
function generateSummary(records: any[]): any[] {
  const productMap = new Map<string, { product_id: string; product_name: string; total_quantity: number }>();
  
  records.forEach(record => {
    const existing = productMap.get(record.productId);
    if (existing) {
      existing.total_quantity += record.quantityProduced;
    } else {
      productMap.set(record.productId, {
        product_id: record.productId,
        product_name: record.productName,
        total_quantity: record.quantityProduced,
      });
    }
  });
  
  return Array.from(productMap.values());
}

/**
 * Group records by category for grouped reports
 */
function groupByCategory(records: any[]): any[] {
  const categoryMap = new Map<string, any>();
  
  records.forEach(record => {
    const category = record.category || 'Mattresses';
    const subCategory = record.subCategory || null;
    
    if (!categoryMap.has(category)) {
      categoryMap.set(category, {
        category,
        category_total: 0,
        sub_categories: new Map<string | null, any>(),
      });
    }
    
    const cat = categoryMap.get(category)!;
    cat.category_total += record.quantityProduced;
    
    if (!cat.sub_categories.has(subCategory)) {
      cat.sub_categories.set(subCategory, {
        sub_category: subCategory,
        sub_category_total: 0,
        products: [],
      });
    }
    
    const subCat = cat.sub_categories.get(subCategory)!;
    subCat.sub_category_total += record.quantityProduced;
    
    // Find or create product in sub_category
    const existingProduct = subCat.products.find((p: any) => p.product_id === record.productId);
    if (existingProduct) {
      existingProduct.total_quantity += record.quantityProduced;
    } else {
      subCat.products.push({
        product_id: record.productId,
        product_name: record.productName,
        total_quantity: record.quantityProduced,
      });
    }
  });
  
  // Convert maps to arrays
  return Array.from(categoryMap.values()).map(cat => ({
    ...cat,
    sub_categories: Array.from(cat.sub_categories.values()),
  }));
}

// ============================================================================
// Daily Production/Dispatch Reports
// ============================================================================

export async function getDailyDispatchReport(date: string): Promise<{ items: any[]; summary: any[] }> {
  const production = await mockApi.getProduction();
  const targetDate = date.split('T')[0];
  
  const filtered = production.filter(record => {
    const recordDate = new Date(record.createdAt).toISOString().split('T')[0];
    return recordDate === targetDate;
  });
  
  return {
    items: transformToDispatchFormat(filtered),
    summary: generateSummary(filtered),
  };
}

export async function getDailyGroupedDispatchReport(date: string): Promise<{
  date: string;
  grouped_summary: any[];
  total_items: number;
  total_quantity: number;
}> {
  const production = await mockApi.getProduction();
  const targetDate = date.split('T')[0];
  
  const filtered = production.filter(record => {
    const recordDate = new Date(record.createdAt).toISOString().split('T')[0];
    return recordDate === targetDate;
  });
  
  const grouped = groupByCategory(filtered);
  const totalQuantity = filtered.reduce((sum, r) => sum + r.quantityProduced, 0);
  
  return {
    date: targetDate,
    grouped_summary: grouped,
    total_items: filtered.length,
    total_quantity: totalQuantity,
  };
}

// ============================================================================
// Weekly Production/Dispatch Reports
// ============================================================================

export async function getWeeklyDispatchReport(fromDate: string, toDate: string): Promise<{ items: any[]; summary: any[] }> {
  const production = await mockApi.getProduction();
  const filtered = filterByDateRange(production, fromDate, toDate);
  
  return {
    items: transformToDispatchFormat(filtered),
    summary: generateSummary(filtered),
  };
}

export async function getWeeklyGroupedDispatchReport(fromDate: string, toDate: string): Promise<{
  from_date: string;
  to_date: string;
  grouped_summary: any[];
  total_items: number;
  total_quantity: number;
}> {
  const production = await mockApi.getProduction();
  const filtered = filterByDateRange(production, fromDate, toDate);
  
  const grouped = groupByCategory(filtered);
  const totalQuantity = filtered.reduce((sum, r) => sum + r.quantityProduced, 0);
  
  return {
    from_date: fromDate,
    to_date: toDate,
    grouped_summary: grouped,
    total_items: filtered.length,
    total_quantity: totalQuantity,
  };
}

// ============================================================================
// Monthly Production/Dispatch Reports
// ============================================================================

export async function getMonthlyDispatchReport(fromDate: string, toDate: string): Promise<{ items: any[]; summary: any[] }> {
  const production = await mockApi.getProduction();
  const filtered = filterByDateRange(production, fromDate, toDate);
  
  return {
    items: transformToDispatchFormat(filtered),
    summary: generateSummary(filtered),
  };
}

export async function getMonthlyGroupedDispatchReport(fromDate: string, toDate: string): Promise<{
  from_date: string;
  to_date: string;
  grouped_summary: any[];
  total_items: number;
  total_quantity: number;
}> {
  const production = await mockApi.getProduction();
  const filtered = filterByDateRange(production, fromDate, toDate);
  
  const grouped = groupByCategory(filtered);
  const totalQuantity = filtered.reduce((sum, r) => sum + r.quantityProduced, 0);
  
  return {
    from_date: fromDate,
    to_date: toDate,
    grouped_summary: grouped,
    total_items: filtered.length,
    total_quantity: totalQuantity,
  };
}

// ============================================================================
// Delete Push Production
// ============================================================================

export async function deletePushProduction(pushId: string, username: string): Promise<{ message: string }> {
  await mockApi.removeProduction(pushId);
  return { message: 'Successfully deleted' };
}

// ============================================================================
// Normal Reports (Daily/Weekly/Monthly Inventory Reports)
// ============================================================================

/**
 * Generate inventory report items with group totals
 */
async function generateInventoryReportItems(inventory: any[]): Promise<any[]> {
  const items: any[] = [];
  const groupMap = new Map<string, any[]>();
  
  // Group items by group_name
  inventory.forEach(item => {
    const groupName = item.group_name || item.category || 'Uncategorized';
    if (!groupMap.has(groupName)) {
      groupMap.set(groupName, []);
    }
    groupMap.get(groupName)!.push(item);
  });
  
  // Generate report items with totals
  groupMap.forEach((groupItems, groupName) => {
    let groupTotals = {
      opening_stock_qty: 0,
      opening_stock_amount: 0,
      inward_qty: 0,
      inward_amount: 0,
      consumption_qty: 0,
      consumption_amount: 0,
      balance_qty: 0,
      balance_amount: 0,
    };
    
    groupItems.forEach(item => {
      const rate = item.cost || 0;
      const openingQty = item.minStockLimit || Math.floor(item.quantity * 0.8);
      const inwardQty = Math.floor(Math.random() * 50);
      const consumptionQty = Math.floor(Math.random() * 30);
      const balanceQty = item.available || item.quantity;
      
      const rowData = {
        id: item.id,
        group_name: groupName,
        description: item.name,
        rate: rate,
        opening_stock_qty: openingQty,
        opening_stock_amount: openingQty * rate,
        inward_qty: inwardQty,
        inward_amount: inwardQty * rate,
        consumption_qty: consumptionQty,
        consumption_amount: consumptionQty * rate,
        balance_qty: balanceQty,
        balance_amount: balanceQty * rate,
      };
      
      items.push(rowData);
      
      groupTotals.opening_stock_qty += openingQty;
      groupTotals.opening_stock_amount += openingQty * rate;
      groupTotals.inward_qty += inwardQty;
      groupTotals.inward_amount += inwardQty * rate;
      groupTotals.consumption_qty += consumptionQty;
      groupTotals.consumption_amount += consumptionQty * rate;
      groupTotals.balance_qty += balanceQty;
      groupTotals.balance_amount += balanceQty * rate;
    });
    
    // Add group total row
    items.push({
      id: `total-${groupName}`,
      group_name: groupName,
      description: `TOTAL: ${groupName}`,
      rate: '',
      ...groupTotals,
    });
  });
  
  return items;
}

/**
 * Generate group summary for reports
 */
function generateGroupSummary(items: any[]): any[] {
  const groupMap = new Map<string, any>();
  
  items.forEach(item => {
    if (item.description?.startsWith('TOTAL:')) return;
    
    const groupName = item.group_name || 'Uncategorized';
    if (!groupMap.has(groupName)) {
      groupMap.set(groupName, {
        description: groupName,
        opening_stock_qty: 0,
        opening_stock_amount: 0,
        inward_qty: 0,
        inward_amount: 0,
        consumption_qty: 0,
        consumption_amount: 0,
        balance_qty: 0,
        balance_amount: 0,
      });
    }
    
    const group = groupMap.get(groupName)!;
    group.opening_stock_qty += item.opening_stock_qty || 0;
    group.opening_stock_amount += item.opening_stock_amount || 0;
    group.inward_qty += item.inward_qty || 0;
    group.inward_amount += item.inward_amount || 0;
    group.consumption_qty += item.consumption_qty || 0;
    group.consumption_amount += item.consumption_amount || 0;
    group.balance_qty += item.balance_qty || 0;
    group.balance_amount += item.balance_amount || 0;
  });
  
  return Array.from(groupMap.values());
}

/**
 * Generate mock transactions for activity log
 */
function generateMockTransactions(date: string): any {
  const operations = [
    { operation_type: 'CreateStock', details: { username: 'admin', item_name: 'Foam Sheet', quantity: 100 } },
    { operation_type: 'AddStockQuantity', details: { username: 'store', item_name: 'Cotton Cover', quantity: 50 } },
    { operation_type: 'SubtractStockQuantity', details: { username: 'manager', item_name: 'Spring Coil', quantity: 25 } },
    { operation_type: 'PushToProduction', details: { username: 'admin', product_name: 'King Size Mattress', quantity: 10 } },
    { operation_type: 'SaveOpeningStock', details: { username: 'admin', total_items: 45 } },
  ];
  
  return {
    [date]: {
      operations: operations.map((op, idx) => ({
        ...op,
        transaction_id: `TXN-${date}-${idx}`,
        timestamp: new Date(`${date}T${10 + idx}:30:00`).toISOString(),
      })),
    },
  };
}

export async function getDailyNormalReport(date: string): Promise<any> {
  const inventory = await mockApi.getInventory();
  const items = await generateInventoryReportItems(inventory);
  const groupSummary = generateGroupSummary(items);
  const transactions = generateMockTransactions(date);
  
  return {
    report_date: date,
    items,
    group_summary: groupSummary,
    transactions,
  };
}

export async function getWeeklyNormalReport(startDate: string, endDate: string): Promise<any> {
  const inventory = await mockApi.getInventory();
  const items = await generateInventoryReportItems(inventory);
  const groupSummary = generateGroupSummary(items);
  
  return {
    start_date: startDate,
    end_date: endDate,
    items,
    group_summary: groupSummary,
    transactions: {},
  };
}

export async function getMonthlyNormalReport(month: string): Promise<any> {
  const inventory = await mockApi.getInventory();
  const items = await generateInventoryReportItems(inventory);
  const groupSummary = generateGroupSummary(items);
  
  return {
    month,
    items,
    group_summary: groupSummary,
    transactions: {},
  };
}

// ============================================================================
// Inward Reports
// ============================================================================

export async function getDailyInwardReport(date: string): Promise<any> {
  const grns = await mockApi.getGRNHistory();
  const targetDate = date.split('T')[0];
  
  const filtered = grns.filter(grn => {
    const grnDate = new Date(grn.date).toISOString().split('T')[0];
    return grnDate === targetDate;
  });
  
  const items = filtered.map(grn => ({
    grn_id: grn.id,
    material_name: grn.materialName,
    quantity: grn.quantity,
    unit: grn.unit,
    rate: grn.unitCost,
    total_amount: grn.totalCost,
    supplier: grn.supplierName,
    invoice_no: grn.invoiceNumber,
    timestamp: grn.date,
  }));
  
  return {
    report_date: date,
    items,
    total_quantity: items.reduce((sum, i) => sum + i.quantity, 0),
    total_amount: items.reduce((sum, i) => sum + i.total_amount, 0),
  };
}

export async function getWeeklyInwardReport(startDate: string, endDate: string): Promise<any> {
  const grns = await mockApi.getGRNHistory();
  const filtered = filterByDateRange(grns, startDate, endDate);
  
  const items = filtered.map(grn => ({
    grn_id: grn.id,
    material_name: grn.materialName,
    quantity: grn.quantity,
    unit: grn.unit,
    rate: grn.unitCost,
    total_amount: grn.totalCost,
    supplier: grn.supplierName,
    invoice_no: grn.invoiceNumber,
    timestamp: grn.date,
  }));
  
  return {
    start_date: startDate,
    end_date: endDate,
    items,
    total_quantity: items.reduce((sum, i) => sum + i.quantity, 0),
    total_amount: items.reduce((sum, i) => sum + i.total_amount, 0),
  };
}

export async function getMonthlyInwardReport(month: string): Promise<any> {
  const grns = await mockApi.getGRNHistory();
  const [year, monthNum] = month.split('-');
  const startDate = `${year}-${monthNum}-01`;
  const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0];
  
  const filtered = filterByDateRange(grns, startDate, endDate);
  
  const items = filtered.map(grn => ({
    grn_id: grn.id,
    material_name: grn.materialName,
    quantity: grn.quantity,
    unit: grn.unit,
    rate: grn.unitCost,
    total_amount: grn.totalCost,
    supplier: grn.supplierName,
    invoice_no: grn.invoiceNumber,
    timestamp: grn.date,
  }));
  
  return {
    month,
    items,
    total_quantity: items.reduce((sum, i) => sum + i.quantity, 0),
    total_amount: items.reduce((sum, i) => sum + i.total_amount, 0),
  };
}

// ============================================================================
// Consumption Reports
// ============================================================================

export async function getDailyConsumptionReport(date: string): Promise<any> {
  const production = await mockApi.getProduction();
  const targetDate = date.split('T')[0];
  
  const filtered = production.filter(record => {
    const recordDate = new Date(record.createdAt).toISOString().split('T')[0];
    return recordDate === targetDate;
  });
  
  // Aggregate material consumption
  const consumptionMap = new Map<string, { material_name: string; quantity: number; unit: string; cost: number }>();
  
  filtered.forEach(record => {
    record.materialConsumption?.forEach((mc: any) => {
      const existing = consumptionMap.get(mc.materialName);
      if (existing) {
        existing.quantity += mc.quantityConsumed;
        existing.cost += mc.totalCost;
      } else {
        consumptionMap.set(mc.materialName, {
          material_name: mc.materialName,
          quantity: mc.quantityConsumed,
          unit: mc.unit,
          cost: mc.totalCost,
        });
      }
    });
  });
  
  return {
    report_date: date,
    items: Array.from(consumptionMap.values()),
    total_cost: Array.from(consumptionMap.values()).reduce((sum, i) => sum + i.cost, 0),
  };
}

export async function getWeeklyConsumptionReport(startDate: string, endDate: string): Promise<any> {
  const production = await mockApi.getProduction();
  const filtered = filterByDateRange(production, startDate, endDate);
  
  const consumptionMap = new Map<string, { material_name: string; quantity: number; unit: string; cost: number }>();
  
  filtered.forEach(record => {
    record.materialConsumption?.forEach((mc: any) => {
      const existing = consumptionMap.get(mc.materialName);
      if (existing) {
        existing.quantity += mc.quantityConsumed;
        existing.cost += mc.totalCost;
      } else {
        consumptionMap.set(mc.materialName, {
          material_name: mc.materialName,
          quantity: mc.quantityConsumed,
          unit: mc.unit,
          cost: mc.totalCost,
        });
      }
    });
  });
  
  return {
    start_date: startDate,
    end_date: endDate,
    items: Array.from(consumptionMap.values()),
    total_cost: Array.from(consumptionMap.values()).reduce((sum, i) => sum + i.cost, 0),
  };
}

export async function getMonthlyConsumptionReport(month: string): Promise<any> {
  const production = await mockApi.getProduction();
  const [year, monthNum] = month.split('-');
  const startDate = `${year}-${monthNum}-01`;
  const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0];
  
  const filtered = filterByDateRange(production, startDate, endDate);
  
  const consumptionMap = new Map<string, { material_name: string; quantity: number; unit: string; cost: number }>();
  
  filtered.forEach(record => {
    record.materialConsumption?.forEach((mc: any) => {
      const existing = consumptionMap.get(mc.materialName);
      if (existing) {
        existing.quantity += mc.quantityConsumed;
        existing.cost += mc.totalCost;
      } else {
        consumptionMap.set(mc.materialName, {
          material_name: mc.materialName,
          quantity: mc.quantityConsumed,
          unit: mc.unit,
          cost: mc.totalCost,
        });
      }
    });
  });
  
  return {
    month,
    items: Array.from(consumptionMap.values()),
    total_cost: Array.from(consumptionMap.values()).reduce((sum, i) => sum + i.cost, 0),
  };
}

// ============================================================================
// Grid Reports (Monthly Inward/Outward)
// ============================================================================

export async function getMonthlyInwardGrid(month: string): Promise<any> {
  const grns = await mockApi.getGRNHistory();
  const [year, monthNum] = month.split('-');
  const daysInMonth = new Date(parseInt(year), parseInt(monthNum), 0).getDate();
  
  // Create grid data structure
  const materials = new Map<string, any>();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${monthNum.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayGrns = grns.filter(grn => grn.date.startsWith(dateStr));
    
    dayGrns.forEach(grn => {
      if (!materials.has(grn.materialName)) {
        materials.set(grn.materialName, {
          material_name: grn.materialName,
          unit: grn.unit,
          days: {},
          total: 0,
        });
      }
      
      const mat = materials.get(grn.materialName)!;
      mat.days[day] = (mat.days[day] || 0) + grn.quantity;
      mat.total += grn.quantity;
    });
  }
  
  return {
    month,
    days_in_month: daysInMonth,
    materials: Array.from(materials.values()),
  };
}

export async function getMonthlyOutwardGrid(month: string): Promise<any> {
  const production = await mockApi.getProduction();
  const [year, monthNum] = month.split('-');
  const daysInMonth = new Date(parseInt(year), parseInt(monthNum), 0).getDate();
  
  // Create grid data structure for material consumption (outward)
  const materials = new Map<string, any>();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${monthNum.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayProduction = production.filter(p => p.createdAt.startsWith(dateStr));
    
    dayProduction.forEach(prod => {
      prod.materialConsumption?.forEach((mc: any) => {
        if (!materials.has(mc.materialName)) {
          materials.set(mc.materialName, {
            material_name: mc.materialName,
            unit: mc.unit,
            days: {},
            total: 0,
          });
        }
        
        const mat = materials.get(mc.materialName)!;
        mat.days[day] = (mat.days[day] || 0) + mc.quantityConsumed;
        mat.total += mc.quantityConsumed;
      });
    });
  }
  
  return {
    month,
    days_in_month: daysInMonth,
    materials: Array.from(materials.values()),
  };
}

// ============================================================================
// Closing Stock
// ============================================================================

export async function saveClosingStock(data: any): Promise<{ message: string }> {
  const today = format(new Date(), 'yyyy-MM-dd');
  await mockApi.saveClosingStock(today, data);
  return { message: 'Closing stock saved successfully' };
}

// ============================================================================
// Export all functions as default object for easy import
// ============================================================================

export const reportsApi = {
  // Dispatch reports
  getDailyDispatchReport,
  getWeeklyDispatchReport,
  getMonthlyDispatchReport,
  getDailyGroupedDispatchReport,
  getWeeklyGroupedDispatchReport,
  getMonthlyGroupedDispatchReport,
  deletePushProduction,
  
  // Normal reports
  getDailyNormalReport,
  getWeeklyNormalReport,
  getMonthlyNormalReport,
  
  // Inward reports
  getDailyInwardReport,
  getWeeklyInwardReport,
  getMonthlyInwardReport,
  
  // Consumption reports
  getDailyConsumptionReport,
  getWeeklyConsumptionReport,
  getMonthlyConsumptionReport,
  
  // Grid reports
  getMonthlyInwardGrid,
  getMonthlyOutwardGrid,
  
  // Stock
  saveClosingStock,
};
