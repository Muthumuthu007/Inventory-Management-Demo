/**
 * Mock API Service - Data Merging and Async Operations
 * 
 * This service provides the main API interface for the demo application.
 * It combines base mock data with localStorage modifications and simulates
 * realistic network delays for all operations.
 * 
 * Key Features:
 * - Data merging: localStorage data overrides base mockData
 * - Realistic async delays (50-200ms)
 * - Unique ID generation using timestamps
 * - Complete API interface matching original backend
 * 
 * Architecture:
 * 1. Load base data from mockData files
 * 2. Check localStorage for user modifications via storageService
 * 3. Merge data: localStorage takes precedence for matching IDs
 * 4. Return merged data with simulated network delay
 * 
 * Requirements: 13.3, 13.5, 13.6, 13.10
 */

import {
  RawMaterial,
  Product,
  Supplier,
  GRNRecord,
  ProductionRecord,
  DispatchRecord,
  CostingRecord,
  StockData,
  LoginResponse,
} from '../types/mockData';

import {
  mockSuppliers,
  mockMaterials,
  mockProducts,
  mockGRNs,
  mockProduction,
  mockDispatches,
  generateId,
  simulateDelay,
} from './mockData';

import { validateCredentials } from './mockData/users';
import { storageService } from './storageService';

/**
 * MockApiService Class
 * Provides all API methods with data merging logic
 */
class MockApiService {
  // ============================================================================
  // Data Merging Methods
  // ============================================================================

  /**
   * Merge base inventory data with localStorage modifications
   * localStorage data takes precedence for matching IDs
   */
  private getMergedInventory(): RawMaterial[] {
    const baseData = mockMaterials;
    const storedData = storageService.getInventory();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    // Create a map for efficient merging
    const merged = new Map<string, RawMaterial>();

    // Add base data
    baseData.forEach(item => merged.set(item.id, item));

    // Override with stored data (localStorage takes precedence)
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Merge base products with localStorage modifications
   */
  private getMergedProducts(): Product[] {
    const baseData = mockProducts;
    const storedData = storageService.getProducts();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    const merged = new Map<string, Product>();
    baseData.forEach(item => merged.set(item.id, item));
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Merge base suppliers with localStorage modifications
   */
  private getMergedSuppliers(): Supplier[] {
    const baseData = mockSuppliers;
    const storedData = storageService.getSuppliers();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    const merged = new Map<string, Supplier>();
    baseData.forEach(item => merged.set(item.id, item));
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Get merged GRN records (localStorage appends to base data)
   */
  private getMergedGRNs(): GRNRecord[] {
    const baseData = mockGRNs;
    const storedData = storageService.getGRNs();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    const merged = new Map<string, GRNRecord>();
    baseData.forEach(item => merged.set(item.id, item));
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Get merged production records (localStorage appends to base data)
   */
  private getMergedProduction(): ProductionRecord[] {
    const baseData = mockProduction;
    const storedData = storageService.getProduction();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    const merged = new Map<string, ProductionRecord>();
    baseData.forEach(item => merged.set(item.id, item));
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Get merged dispatch records (localStorage appends to base data)
   */
  private getMergedDispatches(): DispatchRecord[] {
    const baseData = mockDispatches;
    const storedData = storageService.getDispatches();

    if (!storedData || storedData.length === 0) {
      return [...baseData];
    }

    const merged = new Map<string, DispatchRecord>();
    baseData.forEach(item => merged.set(item.id, item));
    storedData.forEach(item => merged.set(item.id, item));

    return Array.from(merged.values());
  }

  /**
   * Get merged costing records (stored only in localStorage)
   */
  private getMergedCostings(): CostingRecord[] {
    const storedData = storageService.getCostings();
    return storedData || [];
  }

  // ============================================================================
  // Authentication Operations
  // ============================================================================

  /**
   * Authenticate user with username and password
   * Validates against demo users and generates mock JWT token
   * 
   * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7, 3.8
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    await simulateDelay();

    // Validate credentials against demo users
    const user = validateCredentials(username, password);

    if (!user) {
      return {
        success: false,
        token: '',
        user: {
          id: '',
          username: '',
          role: 'user',
          permissions: [],
          fullName: '',
        },
        message: 'Invalid credentials',
      };
    }

    // Generate mock JWT token
    const tokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
      iat: Date.now(),
      exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };

    // Create a simple mock JWT token (base64 encoded payload)
    const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify(tokenPayload))}.mock_signature`;

    // Store auth session in localStorage
    storageService.setAuthToken(mockToken);
    storageService.setAuthUsername(user.username);
    storageService.setAuthPermissions(user.permissions);
    storageService.setAuthUser(user);

    return {
      success: true,
      token: mockToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions,
        fullName: user.fullName,
      },
      message: 'Login successful',
    };
  }

  /**
   * Logout current user
   * Clears auth session from localStorage
   * 
   * Requirements: 3.1
   */
  async logout(): Promise<void> {
    await simulateDelay();

    // Clear all authentication data from localStorage
    storageService.clearAuthData();
  }

  // ============================================================================
  // Inventory Operations
  // ============================================================================

  /**
   * Get all raw materials with merged data
   */
  async getInventory(): Promise<RawMaterial[]> {
    await simulateDelay();
    return this.getMergedInventory();
  }

  /**
   * Get a single material by ID
   */
  async getMaterial(materialId: string): Promise<RawMaterial | null> {
    await simulateDelay();
    const inventory = this.getMergedInventory();
    return inventory.find(m => m.id === materialId) || null;
  }

  /**
   * Update material stock quantity
   */
  async updateStock(materialId: string, quantityChange: number): Promise<void> {
    await simulateDelay();

    const inventory = this.getMergedInventory();
    const material = inventory.find(m => m.id === materialId);

    if (!material) {
      throw new Error(`Material with ID ${materialId} not found`);
    }

    // Update quantities
    material.available += quantityChange;
    material.quantity += quantityChange;
    material.updated_at = new Date().toISOString();

    // Recalculate costs
    material.gst_amount = material.cost * (material.gst / 100);
    material.total_cost = material.cost + material.gst_amount;

    // Save to localStorage
    storageService.setInventory(inventory);
  }

  /**
   * Add new material to inventory
   */
  async addMaterial(material: RawMaterial): Promise<void> {
    await simulateDelay();

    const inventory = this.getMergedInventory();
    inventory.push(material);

    storageService.setInventory(inventory);
  }

  /**
   * Update material properties
   */
  async updateMaterial(materialId: string, updates: Partial<RawMaterial>): Promise<void> {
    await simulateDelay();

    const inventory = this.getMergedInventory();
    const index = inventory.findIndex(m => m.id === materialId);

    if (index === -1) {
      throw new Error(`Material with ID ${materialId} not found`);
    }

    inventory[index] = {
      ...inventory[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    storageService.setInventory(inventory);
  }

  /**
   * Remove material from inventory
   */
  async removeMaterial(materialId: string): Promise<void> {
    await simulateDelay();

    const inventory = this.getMergedInventory();
    const filtered = inventory.filter(m => m.id !== materialId);

    storageService.setInventory(filtered);
  }

  // ============================================================================
  // Product Operations
  // ============================================================================

  /**
   * Get all products with merged data
   */
  async getProducts(): Promise<Product[]> {
    await simulateDelay();
    return this.getMergedProducts();
  }

  /**
   * Get a single product by ID
   */
  async getProduct(productId: string): Promise<Product | null> {
    await simulateDelay();
    const products = this.getMergedProducts();
    return products.find(p => p.id === productId) || null;
  }

  /**
   * Add new product
   */
  async addProduct(product: Product): Promise<void> {
    await simulateDelay();

    const products = this.getMergedProducts();
    products.push(product);

    storageService.setProducts(products);
  }

  /**
   * Update product properties
   */
  async updateProduct(productId: string, updates: Partial<Product>): Promise<void> {
    await simulateDelay();

    const products = this.getMergedProducts();
    const index = products.findIndex(p => p.id === productId);

    if (index === -1) {
      throw new Error(`Product with ID ${productId} not found`);
    }

    products[index] = { ...products[index], ...updates };
    storageService.setProducts(products);
  }

  /**
   * Remove product
   */
  async removeProduct(productId: string): Promise<void> {
    await simulateDelay();

    const products = this.getMergedProducts();
    const filtered = products.filter(p => p.id !== productId);

    storageService.setProducts(filtered);
  }

  // ============================================================================
  // Supplier Operations
  // ============================================================================

  /**
   * Get all suppliers with merged data
   */
  async getSuppliers(): Promise<Supplier[]> {
    await simulateDelay();
    return this.getMergedSuppliers();
  }

  /**
   * Get a single supplier by ID
   */
  async getSupplier(supplierId: string): Promise<Supplier | null> {
    await simulateDelay();
    const suppliers = this.getMergedSuppliers();
    return suppliers.find(s => s.id === supplierId) || null;
  }

  /**
   * Add new supplier
   */
  async addSupplier(supplier: Supplier): Promise<void> {
    await simulateDelay();

    const suppliers = this.getMergedSuppliers();
    suppliers.push(supplier);

    storageService.setSuppliers(suppliers);
  }

  /**
   * Update supplier properties
   */
  async updateSupplier(supplierId: string, updates: Partial<Supplier>): Promise<void> {
    await simulateDelay();

    const suppliers = this.getMergedSuppliers();
    const index = suppliers.findIndex(s => s.id === supplierId);

    if (index === -1) {
      throw new Error(`Supplier with ID ${supplierId} not found`);
    }

    suppliers[index] = { ...suppliers[index], ...updates };
    storageService.setSuppliers(suppliers);
  }

  /**
   * Remove supplier
   */
  async removeSupplier(supplierId: string): Promise<void> {
    await simulateDelay();

    const suppliers = this.getMergedSuppliers();
    const filtered = suppliers.filter(s => s.id !== supplierId);

    storageService.setSuppliers(filtered);
  }

  // ============================================================================
  // GRN Operations
  // ============================================================================

  /**
   * Get all GRN records with merged data
   */
  async getGRNs(startDate?: string, endDate?: string): Promise<GRNRecord[]> {
    await simulateDelay();

    let grns = this.getMergedGRNs();

    // Apply date filtering if provided
    if (startDate || endDate) {
      grns = grns.filter(grn => {
        const grnDate = new Date(grn.date);
        if (startDate && grnDate < new Date(startDate)) return false;
        if (endDate && grnDate > new Date(endDate)) return false;
        return true;
      });
    }

    // Sort by date descending (most recent first)
    return grns.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /**
   * Create new GRN record and update inventory
   * Requirements: 1.1, 1.4, 5.2, 11.2
   */
  async createGRN(grn: GRNRecord): Promise<void> {
    await simulateDelay();

    // Add unique ID if not provided
    if (!grn.id) {
      grn.id = generateId('GRN');
    }

    // Add timestamp
    if (!grn.createdAt) {
      grn.createdAt = new Date().toISOString();
    }

    // Update inventory based on GRN (Requirement 11.2)
    await this.updateStock(grn.materialId, grn.quantity);

    // Add to storage
    const grns = this.getMergedGRNs();
    grns.push(grn);
    storageService.setGRNs(grns);
  }

  /**
   * Get GRN history with optional date range filtering
   * Alias for getGRNs() method
   * Requirements: 1.1, 1.4, 5.2
   */
  async getGRNHistory(startDate?: string, endDate?: string): Promise<GRNRecord[]> {
    return this.getGRNs(startDate, endDate);
  }

  /**
   * Update GRN record
   */
  async updateGRN(grnId: string, updates: Partial<GRNRecord>): Promise<void> {
    await simulateDelay();

    const grns = this.getMergedGRNs();
    const index = grns.findIndex(g => g.id === grnId);

    if (index === -1) {
      throw new Error(`GRN with ID ${grnId} not found`);
    }

    grns[index] = { ...grns[index], ...updates };
    storageService.setGRNs(grns);
  }

  /**
   * Remove GRN record
   */
  async removeGRN(grnId: string): Promise<void> {
    await simulateDelay();

    const grns = this.getMergedGRNs();
    const filtered = grns.filter(g => g.id !== grnId);

    storageService.setGRNs(filtered);
  }

  // ============================================================================
  // Production Operations
  // ============================================================================

  /**
   * Get all production records with merged data
   */
  async getProduction(startDate?: string, endDate?: string): Promise<ProductionRecord[]> {
    await simulateDelay();

    let production = this.getMergedProduction();

    // Apply date filtering if provided
    if (startDate || endDate) {
      production = production.filter(prod => {
        const prodDate = new Date(prod.createdAt);
        if (startDate && prodDate < new Date(startDate)) return false;
        if (endDate && prodDate > new Date(endDate)) return false;
        return true;
      });
    }

    // Sort by date descending (most recent first)
    return production.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  /**
   * Create production entry with material consumption
   * Requirements: 1.1, 1.4, 5.4, 11.1, 11.4, 11.9
   * 
   * This method:
   * 1. Validates material availability
   * 2. Consumes raw materials (reduces inventory)
   * 3. Creates production record with WIP status
   * 4. Tracks material consumption details
   */
  async createProduction(
    productId: string,
    quantity: number,
    username: string,
    productionCostPerUnit: number
  ): Promise<import('../types/mockData').ProductionResponse> {
    await simulateDelay();

    // Get product details
    const product = await this.getProduct(productId);
    if (!product) {
      return {
        message: 'Product not found',
        can_produce: false,
        reason: `Product with ID ${productId} does not exist`,
      };
    }

    // Get current inventory
    const inventory = this.getMergedInventory();

    // Validate material availability
    const insufficientMaterials: import('../types/mockData').InsufficientMaterial[] = [];
    
    for (const material of product.materials) {
      const inventoryItem = inventory.find(m => m.name === material.materialName);
      if (!inventoryItem) {
        insufficientMaterials.push({
          material_id: material.materialId || '',
          material_name: material.materialName,
          required_per_unit: material.quantity,
          available_stock: 0,
          shortage: material.quantity * quantity,
        });
        continue;
      }

      const required = material.quantity * quantity;
      if (inventoryItem.available < required) {
        insufficientMaterials.push({
          material_id: inventoryItem.id,
          material_name: material.materialName,
          required_per_unit: material.quantity,
          available_stock: inventoryItem.available,
          shortage: required - inventoryItem.available,
        });
      }
    }

    // If any materials are insufficient, return error
    if (insufficientMaterials.length > 0) {
      return {
        message: 'Insufficient materials to complete production',
        can_produce: false,
        reason: 'One or more materials do not have sufficient stock',
        insufficient_materials: insufficientMaterials,
      };
    }

    // Consume raw materials
    const materialConsumption: import('../types/mockData').MaterialConsumption[] = [];
    
    for (const material of product.materials) {
      const inventoryItem = inventory.find(m => m.name === material.materialName);
      if (!inventoryItem) continue;

      const quantityConsumed = material.quantity * quantity;
      
      // Update inventory
      await this.updateStock(inventoryItem.id, -quantityConsumed);

      // Record consumption
      materialConsumption.push({
        materialId: inventoryItem.id,
        materialName: material.materialName,
        quantityConsumed,
        unit: inventoryItem.unit,
        costPerUnit: inventoryItem.cost,
        totalCost: quantityConsumed * inventoryItem.cost,
      });
    }

    // Calculate total production cost
    const totalProductionCost = productionCostPerUnit * quantity;

    // Create production record
    const productionRecord: ProductionRecord = {
      id: generateId('PROD'),
      productId,
      productName: product.name,
      quantityProduced: quantity,
      productionCostPerUnit,
      totalProductionCost,
      status: 'Completed',
      materialConsumption,
      createdBy: username,
      createdAt: new Date().toISOString(),
    };

    // Add to storage
    const productions = this.getMergedProduction();
    productions.push(productionRecord);
    storageService.setProduction(productions);

    // Update product inventory (add finished goods directly)
    const products = this.getMergedProducts();
    const productIndex = products.findIndex(p => p.id === productId);
    if (productIndex !== -1) {
      products[productIndex].inventory += quantity;
      storageService.setProducts(products);
    }

    return {
      message: 'Production successful',
      push_id: productionRecord.id,
      product_id: productId,
      quantity_produced: quantity,
      production_cost_per_unit: productionCostPerUnit,
      total_production_cost: totalProductionCost,
      total_cost: totalProductionCost,
      can_produce: true,
      status: 'success',
    };
  }

  /**
   * Get production history for a date range or specific date
   * Requirements: 1.1, 11.1
   * 
   * Returns list of production records that can be undone (ACTIVE status)
   */
  async getProductionHistory(date?: string): Promise<{ items: any[] }> {
    await simulateDelay();

    let productions = this.getMergedProduction();

    // Filter by date if provided
    if (date) {
      const targetDate = new Date(date).toISOString().split('T')[0];
      productions = productions.filter(prod => {
        const prodDate = new Date(prod.createdAt).toISOString().split('T')[0];
        return prodDate === targetDate;
      });
    }

    // Transform to the expected format for undo list
    const items = productions.map(prod => ({
      push_id: prod.id,
      product_id: prod.productId,
      product_name: prod.productName,
      quantity: prod.quantityProduced,
      production_cost_per_unit: prod.productionCostPerUnit,
      total_cost: prod.totalProductionCost,
      timestamp: prod.createdAt,
      username: prod.createdBy,
      status: 'ACTIVE', // Only active productions can be undone
    }));

    // Sort by timestamp descending (most recent first)
    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return { items };
  }

  /**
   * Undo production entry - restore consumed materials
   * Requirements: 1.1, 11.9
   * 
   * This method:
   * 1. Finds the production record
   * 2. Restores consumed materials to inventory
   * 3. Removes production record
   * 4. Updates product inventory (remove finished goods)
   */
  async undoProduction(pushId: string, _username: string): Promise<import('../types/mockData').ProductionResponse> {
    await simulateDelay();

    // Find the production record
    const productions = this.getMergedProduction();
    const productionIndex = productions.findIndex(p => p.id === pushId);

    if (productionIndex === -1) {
      return {
        message: 'Production record not found',
        can_produce: false,
        reason: `Production record with ID ${pushId} does not exist`,
      };
    }

    const production = productions[productionIndex];

    // Restore consumed materials to inventory
    for (const consumption of production.materialConsumption) {
      await this.updateStock(consumption.materialId, consumption.quantityConsumed);
    }

    // Update product inventory (remove finished goods)
    const products = this.getMergedProducts();
    const productIndex = products.findIndex(p => p.id === production.productId);
    if (productIndex !== -1) {
      products[productIndex].inventory -= production.quantityProduced;
      storageService.setProducts(products);
    }

    // Remove production record
    productions.splice(productionIndex, 1);
    storageService.setProduction(productions);

    return {
      message: 'Production undone successfully',
      status: 'success',
    };
  }

  /**
   * Create new production record (legacy method for backward compatibility)
   */
  async createProductionRecord(production: ProductionRecord): Promise<void> {
    await simulateDelay();

    // Add unique ID if not provided
    if (!production.id) {
      production.id = generateId('PROD');
    }

    // Add timestamp
    if (!production.createdAt) {
      production.createdAt = new Date().toISOString();
    }

    // Add to storage
    const productions = this.getMergedProduction();
    productions.push(production);

    storageService.setProduction(productions);
  }

  /**
   * Update production record
   */
  async updateProduction(productionId: string, updates: Partial<ProductionRecord>): Promise<void> {
    await simulateDelay();

    const productions = this.getMergedProduction();
    const index = productions.findIndex(p => p.id === productionId);

    if (index === -1) {
      throw new Error(`Production record with ID ${productionId} not found`);
    }

    productions[index] = { ...productions[index], ...updates };
    storageService.setProduction(productions);
  }

  /**
   * Remove production record
   */
  async removeProduction(productionId: string): Promise<void> {
    await simulateDelay();

    const productions = this.getMergedProduction();
    const filtered = productions.filter(p => p.id !== productionId);

    storageService.setProduction(filtered);
  }

  // ============================================================================
  // Dispatch Operations
  // ============================================================================

  /**
   * Get all dispatch records with merged data
   */
  async getDispatches(startDate?: string, endDate?: string): Promise<DispatchRecord[]> {
    await simulateDelay();

    let dispatches = this.getMergedDispatches();

    // Apply date filtering if provided
    if (startDate || endDate) {
      dispatches = dispatches.filter(dispatch => {
        const dispatchDate = new Date(dispatch.date);
        if (startDate && dispatchDate < new Date(startDate)) return false;
        if (endDate && dispatchDate > new Date(endDate)) return false;
        return true;
      });
    }

    // Sort by date descending (most recent first)
    return dispatches.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /**
   * Create new dispatch record with finished goods inventory validation
   * Requirements: 1.1, 1.4, 11.3, 11.5
   */
  async createDispatch(dispatch: DispatchRecord): Promise<void> {
    await simulateDelay();

    // Validate finished goods inventory
    const product = await this.getProduct(dispatch.productId);
    
    if (!product) {
      throw new Error(`Product with ID ${dispatch.productId} not found`);
    }

    if (product.inventory < dispatch.quantity) {
      throw new Error(
        `Insufficient inventory for ${dispatch.productName}. ` +
        `Available: ${product.inventory}, Requested: ${dispatch.quantity}`
      );
    }

    // Add unique ID if not provided
    if (!dispatch.id) {
      dispatch.id = generateId('DISP');
    }

    // Add timestamp
    if (!dispatch.createdAt) {
      dispatch.createdAt = new Date().toISOString();
    }

    // Reduce finished goods inventory
    await this.updateProduct(dispatch.productId, {
      inventory: product.inventory - dispatch.quantity
    });

    // Add to storage
    const dispatches = this.getMergedDispatches();
    dispatches.push(dispatch);

    storageService.setDispatches(dispatches);
  }

  /**
   * Update dispatch record
   */
  async updateDispatch(dispatchId: string, updates: Partial<DispatchRecord>): Promise<void> {
    await simulateDelay();

    const dispatches = this.getMergedDispatches();
    const index = dispatches.findIndex(d => d.id === dispatchId);

    if (index === -1) {
      throw new Error(`Dispatch record with ID ${dispatchId} not found`);
    }

    dispatches[index] = { ...dispatches[index], ...updates };
    storageService.setDispatches(dispatches);
  }

  /**
   * Remove dispatch record
   */
  async removeDispatch(dispatchId: string): Promise<void> {
    await simulateDelay();

    const dispatches = this.getMergedDispatches();
    const filtered = dispatches.filter(d => d.id !== dispatchId);

    storageService.setDispatches(filtered);
  }

  /**
   * Get dispatch history (alias for getDispatches)
   * Requirements: 1.1, 1.4
   */
  async getDispatchHistory(startDate?: string, endDate?: string): Promise<DispatchRecord[]> {
    return this.getDispatches(startDate, endDate);
  }

  // ============================================================================
  // Costing Operations
  // ============================================================================

  /**
   * Get all costing records
   */
  async getCostings(): Promise<CostingRecord[]> {
    await simulateDelay();
    return this.getMergedCostings();
  }

  /**
   * Create new costing record
   */
  async createCosting(costing: CostingRecord): Promise<void> {
    await simulateDelay();

    // Add unique ID if not provided
    if (!costing.id) {
      costing.id = generateId('COST');
    }

    // Add timestamp
    if (!costing.createdAt) {
      costing.createdAt = new Date().toISOString();
    }

    const costings = this.getMergedCostings();
    costings.push(costing);

    storageService.setCostings(costings);
  }

  /**
   * Update costing record
   */
  async updateCosting(costingId: string, updates: Partial<CostingRecord>): Promise<void> {
    await simulateDelay();

    const costings = this.getMergedCostings();
    const index = costings.findIndex(c => c.id === costingId);

    if (index === -1) {
      throw new Error(`Costing record with ID ${costingId} not found`);
    }

    costings[index] = { ...costings[index], ...updates };
    storageService.setCostings(costings);
  }

  /**
   * Delete costing record
   */
  async deleteCosting(costingId: string): Promise<void> {
    await simulateDelay();

    const costings = this.getMergedCostings();
    const filtered = costings.filter(c => c.id !== costingId);

    storageService.setCostings(filtered);
  }

  // ============================================================================
  // Opening/Closing Stock Operations
  // ============================================================================

  /**
   * Get opening stock for a specific date
   */
  async getOpeningStock(date: string): Promise<StockData | null> {
    await simulateDelay();
    return storageService.getOpeningStock(date);
  }

  /**
   * Save opening stock for a specific date
   */
  async saveOpeningStock(date: string, data: StockData): Promise<void> {
    await simulateDelay();
    storageService.setOpeningStock(date, data);
    storageService.markOpeningStockSavedToday();
  }

  /**
   * Get closing stock for a specific date
   */
  async getClosingStock(date: string): Promise<StockData | null> {
    await simulateDelay();
    return storageService.getClosingStock(date);
  }

  /**
   * Save closing stock for a specific date
   */
  async saveClosingStock(date: string, data: StockData): Promise<void> {
    await simulateDelay();
    storageService.setClosingStock(date, data);
    storageService.markClosingStockSavedToday();
  }

  // ============================================================================
  // Utility Methods
  // ============================================================================

  /**
   * Reset all demo data to initial state
   */
  async resetDemoData(): Promise<void> {
    await simulateDelay();

    // Clear all localStorage data
    storageService.clear();

    // Mark as reset
    storageService.setLastReset(new Date().toISOString());

    console.log('[MockAPI] Demo data reset to initial state');
  }

  /**
   * Check if demo data is initialized
   */
  async isInitialized(): Promise<boolean> {
    await simulateDelay();
    return storageService.isInitialized();
  }

  /**
   * Mark demo data as initialized
   */
  async markInitialized(): Promise<void> {
    await simulateDelay();
    storageService.markInitialized();
  }

  /**
   * Generate unique ID with optional prefix
   */
  generateId(prefix?: string): string {
    return generateId(prefix);
  }
}

/**
 * Singleton instance of MockApiService
 * Export this instance to use throughout the application
 */
export const mockApi = new MockApiService();

/**
 * Export the class for testing purposes
 */
export default MockApiService;
