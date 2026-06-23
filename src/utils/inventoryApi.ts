import { mockApi } from '../services/mockApi';

/**
 * Mock group hierarchy for demo mode
 * This provides the group structure that GroupTree expects
 */
const MOCK_GROUPS = [
  { group_id: 'GRP001', group_name: 'Foam', parent_id: null },
  { group_id: 'GRP002', group_name: 'Fabric', parent_id: null },
  { group_id: 'GRP003', group_name: 'Components', parent_id: null },
  { group_id: 'GRP004', group_name: 'Finished Goods', parent_id: null },
];

/**
 * Fetch all inventory stocks using mockApi
 * Returns data in hierarchical group format for GroupTree component
 * Requirements: 1.1, 1.2, 1.3, 1.4
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function fetchAllStocks(username: string) {
  try {
    const inventory = await mockApi.getInventory();

    // Transform inventory into group hierarchy
    const groupMap = new Map<string, any>();

    // Initialize groups
    MOCK_GROUPS.forEach(g => {
      groupMap.set(g.group_id, {
        group_id: g.group_id,
        group_name: g.group_name,
        parent_id: g.parent_id,
        items: [],
        subgroups: []
      });
    });

    // Add a default group for items without group_id
    groupMap.set('DEFAULT', {
      group_id: 'DEFAULT',
      group_name: 'Uncategorized',
      parent_id: null,
      items: [],
      subgroups: []
    });

    // Distribute inventory items to their groups
    inventory.forEach(item => {
      const groupId = item.group_id || 'DEFAULT';
      const group = groupMap.get(groupId) || groupMap.get('DEFAULT');
      
      if (group) {
        group.items.push({
          item_id: item.id,
          name: item.name,
          quantity: item.available,
          defective: item.defectiveQuantity || 0,
          total_quantity: item.quantity,
          unit: item.unit,
          cost_per_unit: item.cost,
          gst: item.gst,
          gst_percentage: item.gst,
          gst_amount: item.gst_amount || (item.cost * (item.gst / 100)),
          total_cost: item.total_cost || (item.cost * (1 + item.gst / 100)),
          total_cost_without_gst: item.cost * item.available,
          stock_limit: item.minStockLimit,
          group_id: groupId,
          created_at: item.created_at,
          updated_at: item.updated_at
        });
      }
    });

    // Return only groups that have items or are main groups
    const result = Array.from(groupMap.values()).filter(g => 
      g.items.length > 0 || MOCK_GROUPS.some(mg => mg.group_id === g.group_id)
    );

    return result;
  } catch (error) {
    console.error('Error fetching inventory stocks:', error);
    throw error;
  }
}

/**
 * Save opening stock
 * Note: This method uses mockApi instead of API calls
 * Requirements: 1.1, 1.2, 1.3, 1.4
 */
export async function saveOpeningStock(username: string) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const inventory = await mockApi.getInventory();

    // Create stock data from current inventory
    const stockData = {
      date: today,
      materials: inventory.map(item => ({
        materialId: item.id,
        materialName: item.name,
        quantity: item.available,
        unit: item.unit,
        cost: item.cost,
        totalValue: item.available * item.cost
      })),
      products: [], // Products are handled separately
      totalValue: inventory.reduce((sum, item) => sum + (item.available * item.cost), 0),
      savedBy: username,
      savedAt: new Date().toISOString()
    };

    await mockApi.saveOpeningStock(today, stockData);

    return {
      success: true,
      message: 'Opening stock saved successfully',
      report_date: today,
      timestamp: new Date().toISOString(),
      aggregate_opening_qty: inventory.reduce((sum, item) => sum + item.available, 0),
      aggregate_opening_amount: inventory.reduce((sum, item) => sum + (item.available * item.cost), 0)
    };
  } catch (error) {
    console.error('Error saving opening stock:', error);
    throw error;
  }
}

/**
 * Update stock details
 * Requirements: 1.1, 1.2, 1.3, 1.4
 */
export async function updateStockDetails(payload: {
  name: string;
  username: string;
  gst: number;
  cost_per_unit: number;
  unit: string;
  stock_limit: number;
}) {
  try {
    // Find the material by name
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);

    if (!material) {
      throw new Error(`Material with name ${payload.name} not found`);
    }

    // Update material properties
    await mockApi.updateMaterial(material.id, {
      gst: payload.gst,
      cost: payload.cost_per_unit,
      unit: payload.unit,
      minStockLimit: payload.stock_limit,
      gst_amount: payload.cost_per_unit * (payload.gst / 100),
      total_cost: payload.cost_per_unit + (payload.cost_per_unit * (payload.gst / 100))
    });

    return { success: true, message: 'Stock details updated successfully' };
  } catch (error) {
    console.error('Error updating stock details:', error);
    throw error;
  }
}

/**
 * Create a new material group
 */
export async function createGroup(payload: {
  group_name: string;
  parent_id?: string;
  username: string;
}) {
  // For demo mode, groups are static but we can pretend to create them
  console.log('[Demo] Creating group:', payload);
  return {
    success: true,
    message: 'Group created successfully',
    group_id: `GRP${Date.now()}`
  };
}

/**
 * Delete a material group
 */
export async function deleteGroup(payload: {
  group_id: string;
  username: string;
}) {
  // For demo mode, groups are static but we can pretend to delete them
  console.log('[Demo] Deleting group:', payload);
  return {
    success: true,
    message: 'Group deleted successfully'
  };
}

/**
 * Add quantity to stock
 */
export async function addStockQuantity(payload: {
  name: string;
  quantity: number;
  supplier_name?: string;
  username: string;
}) {
  try {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);

    if (!material) {
      throw new Error(`Material with name ${payload.name} not found`);
    }

    await mockApi.updateStock(material.id, payload.quantity);
    return { success: true, message: 'Stock quantity added successfully' };
  } catch (error) {
    console.error('Error adding stock quantity:', error);
    throw error;
  }
}

/**
 * Subtract quantity from stock
 */
export async function subtractStockQuantity(payload: {
  name: string;
  quantity: number;
  username: string;
}) {
  try {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);

    if (!material) {
      throw new Error(`Material with name ${payload.name} not found`);
    }

    await mockApi.updateStock(material.id, -payload.quantity);
    return { success: true, message: 'Stock quantity subtracted successfully' };
  } catch (error) {
    console.error('Error subtracting stock quantity:', error);
    throw error;
  }
}

/**
 * Create a new stock/material item
 */
export async function createStock(payload: {
  name: string;
  quantity: number;
  defective?: number;
  cost_per_unit: number;
  gst: number;
  stock_limit: number;
  unit: string;
  group_id: string;
  username: string;
}) {
  try {
    const newMaterial = {
      id: `MAT${Date.now()}`,
      name: payload.name,
      quantity: payload.quantity,
      unit: payload.unit,
      cost: payload.cost_per_unit,
      available: payload.quantity - (payload.defective || 0),
      minStockLimit: payload.stock_limit,
      defectiveQuantity: payload.defective || 0,
      gst: payload.gst,
      gst_amount: payload.cost_per_unit * (payload.gst / 100),
      total_cost: payload.cost_per_unit * (1 + payload.gst / 100),
      group_id: payload.group_id,
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    await mockApi.addMaterial(newMaterial);
    return { success: true, message: 'Stock created successfully.' };
  } catch (error) {
    console.error('Error creating stock:', error);
    throw error;
  }
}

/**
 * Delete a stock/material item
 */
export async function deleteStock(payload: {
  name: string;
  username: string;
}) {
  try {
    const inventory = await mockApi.getInventory();
    const material = inventory.find(m => m.name === payload.name);

    if (!material) {
      throw new Error(`Material with name ${payload.name} not found`);
    }

    await mockApi.removeMaterial(material.id);
    return { success: true, message: 'Stock deleted successfully.' };
  } catch (error) {
    console.error('Error deleting stock:', error);
    throw error;
  }
}
