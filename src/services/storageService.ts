/**
 * Storage Service - Type-Safe localStorage Abstraction
 * 
 * This service provides a type-safe abstraction layer over localStorage operations.
 * It handles all data persistence for the demo application, including inventory,
 * production records, GRNs, dispatch records, and more.
 * 
 * Key Features:
 * - Generic get/set/remove/clear methods with TypeScript generics
 * - Domain-specific methods for each data type
 * - Error handling and data validation
 * - Centralized key management through STORAGE_KEYS constant
 * 
 * Usage:
 *   import { storageService } from '@/services/storageService';
 *   
 *   // Generic operations
 *   storageService.set('key', data);
 *   const data = storageService.get<Type>('key');
 *   
 *   // Domain-specific operations
 *   storageService.setInventory(materials);
 *   const inventory = storageService.getInventory();
 */

import {
  RawMaterial,
  ProductionRecord,
  GRNRecord,
  DispatchRecord,
  CostingRecord,
  StockData,
  Supplier,
  Product,
  DemoUser,
} from '@/types/mockData';

/**
 * Storage keys for all localStorage data
 * Centralized to prevent key conflicts and typos
 */
export const STORAGE_KEYS = {
  // Authentication
  AUTH_TOKEN: 'demo_auth_token',
  AUTH_USERNAME: 'demo_auth_username',
  AUTH_PERMISSIONS: 'demo_auth_permissions',
  AUTH_USER: 'demo_auth_user',
  AUTH_ROLE: 'demo_auth_role',
  
  // Data
  INVENTORY: 'demo_inventory',
  PRODUCTION: 'demo_production',
  GRN: 'demo_grn',
  DISPATCH: 'demo_dispatch',
  COSTING: 'demo_costing',
  SUPPLIERS: 'demo_suppliers',
  PRODUCTS: 'demo_products',
  
  // Stock tracking
  OPENING_STOCK_PREFIX: 'demo_opening_stock_',  // + date (YYYY-MM-DD)
  CLOSING_STOCK_PREFIX: 'demo_closing_stock_',  // + date (YYYY-MM-DD)
  OPENING_STOCK_SAVED_TODAY: 'demo_opening_stock_saved_today',
  CLOSING_STOCK_SAVED_TODAY: 'demo_closing_stock_saved_today',
  CURRENT_DATE: 'demo_current_date',
  
  // Metadata
  LAST_RESET: 'demo_last_reset',
  DATA_VERSION: 'demo_data_version',
  INITIALIZED: 'demo_initialized',
} as const;

/**
 * Storage Service Class
 * Provides type-safe localStorage operations with error handling
 */
class StorageService {
  /**
   * Generic get method - retrieves and parses data from localStorage
   * @param key - Storage key
   * @returns Parsed data or null if not found or invalid
   */
  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return null;
      }
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`[StorageService] Error reading key "${key}":`, error);
      return null;
    }
  }

  /**
   * Generic set method - stringifies and stores data in localStorage
   * @param key - Storage key
   * @param value - Data to store
   */
  set<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`[StorageService] Error writing key "${key}":`, error);
      throw new Error(`Failed to save data to localStorage: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Remove a single item from localStorage
   * @param key - Storage key to remove
   */
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`[StorageService] Error removing key "${key}":`, error);
    }
  }

  /**
   * Clear all demo-related data from localStorage
   * Only removes keys with 'demo_' prefix to avoid affecting other app data
   */
  clear(): void {
    try {
      const keysToRemove: string[] = [];
      
      // Collect all demo-related keys
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('demo_')) {
          keysToRemove.push(key);
        }
      }
      
      // Remove collected keys
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      console.log(`[StorageService] Cleared ${keysToRemove.length} demo data keys`);
    } catch (error) {
      console.error('[StorageService] Error clearing localStorage:', error);
    }
  }

  // ============================================================================
  // Authentication Methods
  // ============================================================================

  /**
   * Get authentication token
   */
  getAuthToken(): string | null {
    return this.get<string>(STORAGE_KEYS.AUTH_TOKEN);
  }

  /**
   * Set authentication token
   */
  setAuthToken(token: string): void {
    this.set(STORAGE_KEYS.AUTH_TOKEN, token);
  }

  /**
   * Clear authentication token
   */
  clearAuthToken(): void {
    this.remove(STORAGE_KEYS.AUTH_TOKEN);
  }

  /**
   * Get authenticated username
   */
  getAuthUsername(): string | null {
    return this.get<string>(STORAGE_KEYS.AUTH_USERNAME);
  }

  /**
   * Set authenticated username
   */
  setAuthUsername(username: string): void {
    this.set(STORAGE_KEYS.AUTH_USERNAME, username);
  }

  /**
   * Get user permissions
   */
  getAuthPermissions(): string[] | null {
    return this.get<string[]>(STORAGE_KEYS.AUTH_PERMISSIONS);
  }

  /**
   * Set user permissions
   */
  setAuthPermissions(permissions: string[]): void {
    this.set(STORAGE_KEYS.AUTH_PERMISSIONS, permissions);
  }

  /**
   * Get authenticated user object
   */
  getAuthUser(): DemoUser | null {
    return this.get<DemoUser>(STORAGE_KEYS.AUTH_USER);
  }

  /**
   * Set authenticated user object
   */
  setAuthUser(user: DemoUser): void {
    this.set(STORAGE_KEYS.AUTH_USER, user);
  }

  /**
   * Clear all authentication data
   */
  clearAuthData(): void {
    this.remove(STORAGE_KEYS.AUTH_TOKEN);
    this.remove(STORAGE_KEYS.AUTH_USERNAME);
    this.remove(STORAGE_KEYS.AUTH_PERMISSIONS);
    this.remove(STORAGE_KEYS.AUTH_USER);
    this.remove(STORAGE_KEYS.AUTH_ROLE);
  }

  // ============================================================================
  // Inventory Methods
  // ============================================================================

  /**
   * Get all raw materials inventory
   */
  getInventory(): RawMaterial[] | null {
    return this.get<RawMaterial[]>(STORAGE_KEYS.INVENTORY);
  }

  /**
   * Set entire inventory dataset
   */
  setInventory(inventory: RawMaterial[]): void {
    this.set(STORAGE_KEYS.INVENTORY, inventory);
  }

  /**
   * Update a single material in inventory
   */
  updateMaterial(materialId: string, updates: Partial<RawMaterial>): void {
    const inventory = this.getInventory();
    if (!inventory) {
      throw new Error('Inventory not initialized');
    }

    const index = inventory.findIndex(m => m.id === materialId);
    if (index === -1) {
      throw new Error(`Material with ID ${materialId} not found`);
    }

    inventory[index] = { ...inventory[index], ...updates, updated_at: new Date().toISOString() };
    this.setInventory(inventory);
  }

  /**
   * Add a new material to inventory
   */
  addMaterial(material: RawMaterial): void {
    const inventory = this.getInventory() || [];
    inventory.push(material);
    this.setInventory(inventory);
  }

  /**
   * Remove a material from inventory
   */
  removeMaterial(materialId: string): void {
    const inventory = this.getInventory();
    if (!inventory) return;

    const filtered = inventory.filter(m => m.id !== materialId);
    this.setInventory(filtered);
  }

  // ============================================================================
  // Production Methods
  // ============================================================================

  /**
   * Get all production records
   */
  getProduction(): ProductionRecord[] | null {
    return this.get<ProductionRecord[]>(STORAGE_KEYS.PRODUCTION);
  }

  /**
   * Set entire production dataset
   */
  setProduction(production: ProductionRecord[]): void {
    this.set(STORAGE_KEYS.PRODUCTION, production);
  }

  /**
   * Add a new production record
   */
  addProduction(production: ProductionRecord): void {
    const records = this.getProduction() || [];
    records.push(production);
    this.setProduction(records);
  }

  /**
   * Update a production record
   */
  updateProduction(productionId: string, updates: Partial<ProductionRecord>): void {
    const records = this.getProduction();
    if (!records) {
      throw new Error('Production records not initialized');
    }

    const index = records.findIndex(p => p.id === productionId);
    if (index === -1) {
      throw new Error(`Production record with ID ${productionId} not found`);
    }

    records[index] = { ...records[index], ...updates };
    this.setProduction(records);
  }

  /**
   * Remove a production record
   */
  removeProduction(productionId: string): void {
    const records = this.getProduction();
    if (!records) return;

    const filtered = records.filter(p => p.id !== productionId);
    this.setProduction(filtered);
  }

  // ============================================================================
  // GRN Methods
  // ============================================================================

  /**
   * Get all GRN records
   */
  getGRNs(): GRNRecord[] | null {
    return this.get<GRNRecord[]>(STORAGE_KEYS.GRN);
  }

  /**
   * Set entire GRN dataset
   */
  setGRNs(grns: GRNRecord[]): void {
    this.set(STORAGE_KEYS.GRN, grns);
  }

  /**
   * Add a new GRN record
   */
  addGRN(grn: GRNRecord): void {
    const records = this.getGRNs() || [];
    records.push(grn);
    this.setGRNs(records);
  }

  /**
   * Update a GRN record
   */
  updateGRN(grnId: string, updates: Partial<GRNRecord>): void {
    const records = this.getGRNs();
    if (!records) {
      throw new Error('GRN records not initialized');
    }

    const index = records.findIndex(g => g.id === grnId);
    if (index === -1) {
      throw new Error(`GRN record with ID ${grnId} not found`);
    }

    records[index] = { ...records[index], ...updates };
    this.setGRNs(records);
  }

  /**
   * Remove a GRN record
   */
  removeGRN(grnId: string): void {
    const records = this.getGRNs();
    if (!records) return;

    const filtered = records.filter(g => g.id !== grnId);
    this.setGRNs(filtered);
  }

  // ============================================================================
  // Dispatch Methods
  // ============================================================================

  /**
   * Get all dispatch records
   */
  getDispatches(): DispatchRecord[] | null {
    return this.get<DispatchRecord[]>(STORAGE_KEYS.DISPATCH);
  }

  /**
   * Set entire dispatch dataset
   */
  setDispatches(dispatches: DispatchRecord[]): void {
    this.set(STORAGE_KEYS.DISPATCH, dispatches);
  }

  /**
   * Add a new dispatch record
   */
  addDispatch(dispatch: DispatchRecord): void {
    const records = this.getDispatches() || [];
    records.push(dispatch);
    this.setDispatches(records);
  }

  /**
   * Update a dispatch record
   */
  updateDispatch(dispatchId: string, updates: Partial<DispatchRecord>): void {
    const records = this.getDispatches();
    if (!records) {
      throw new Error('Dispatch records not initialized');
    }

    const index = records.findIndex(d => d.id === dispatchId);
    if (index === -1) {
      throw new Error(`Dispatch record with ID ${dispatchId} not found`);
    }

    records[index] = { ...records[index], ...updates };
    this.setDispatches(records);
  }

  /**
   * Remove a dispatch record
   */
  removeDispatch(dispatchId: string): void {
    const records = this.getDispatches();
    if (!records) return;

    const filtered = records.filter(d => d.id !== dispatchId);
    this.setDispatches(filtered);
  }

  // ============================================================================
  // Costing Methods
  // ============================================================================

  /**
   * Get all costing records
   */
  getCostings(): CostingRecord[] | null {
    return this.get<CostingRecord[]>(STORAGE_KEYS.COSTING);
  }

  /**
   * Set entire costing dataset
   */
  setCostings(costings: CostingRecord[]): void {
    this.set(STORAGE_KEYS.COSTING, costings);
  }

  /**
   * Add a new costing record
   */
  addCosting(costing: CostingRecord): void {
    const records = this.getCostings() || [];
    records.push(costing);
    this.setCostings(records);
  }

  /**
   * Update a costing record
   */
  updateCosting(costingId: string, updates: Partial<CostingRecord>): void {
    const records = this.getCostings();
    if (!records) {
      throw new Error('Costing records not initialized');
    }

    const index = records.findIndex(c => c.id === costingId);
    if (index === -1) {
      throw new Error(`Costing record with ID ${costingId} not found`);
    }

    records[index] = { ...records[index], ...updates };
    this.setCostings(records);
  }

  /**
   * Delete a costing record
   */
  deleteCosting(costingId: string): void {
    const records = this.getCostings();
    if (!records) return;

    const filtered = records.filter(c => c.id !== costingId);
    this.setCostings(filtered);
  }

  // ============================================================================
  // Supplier Methods
  // ============================================================================

  /**
   * Get all suppliers
   */
  getSuppliers(): Supplier[] | null {
    return this.get<Supplier[]>(STORAGE_KEYS.SUPPLIERS);
  }

  /**
   * Set entire supplier dataset
   */
  setSuppliers(suppliers: Supplier[]): void {
    this.set(STORAGE_KEYS.SUPPLIERS, suppliers);
  }

  /**
   * Add a new supplier
   */
  addSupplier(supplier: Supplier): void {
    const suppliers = this.getSuppliers() || [];
    suppliers.push(supplier);
    this.setSuppliers(suppliers);
  }

  /**
   * Update a supplier
   */
  updateSupplier(supplierId: string, updates: Partial<Supplier>): void {
    const suppliers = this.getSuppliers();
    if (!suppliers) {
      throw new Error('Suppliers not initialized');
    }

    const index = suppliers.findIndex(s => s.id === supplierId);
    if (index === -1) {
      throw new Error(`Supplier with ID ${supplierId} not found`);
    }

    suppliers[index] = { ...suppliers[index], ...updates };
    this.setSuppliers(suppliers);
  }

  /**
   * Remove a supplier
   */
  removeSupplier(supplierId: string): void {
    const suppliers = this.getSuppliers();
    if (!suppliers) return;

    const filtered = suppliers.filter(s => s.id !== supplierId);
    this.setSuppliers(filtered);
  }

  // ============================================================================
  // Product Methods
  // ============================================================================

  /**
   * Get all products
   */
  getProducts(): Product[] | null {
    return this.get<Product[]>(STORAGE_KEYS.PRODUCTS);
  }

  /**
   * Set entire product dataset
   */
  setProducts(products: Product[]): void {
    this.set(STORAGE_KEYS.PRODUCTS, products);
  }

  /**
   * Add a new product
   */
  addProduct(product: Product): void {
    const products = this.getProducts() || [];
    products.push(product);
    this.setProducts(products);
  }

  /**
   * Update a product
   */
  updateProduct(productId: string, updates: Partial<Product>): void {
    const products = this.getProducts();
    if (!products) {
      throw new Error('Products not initialized');
    }

    const index = products.findIndex(p => p.id === productId);
    if (index === -1) {
      throw new Error(`Product with ID ${productId} not found`);
    }

    products[index] = { ...products[index], ...updates };
    this.setProducts(products);
  }

  /**
   * Remove a product
   */
  removeProduct(productId: string): void {
    const products = this.getProducts();
    if (!products) return;

    const filtered = products.filter(p => p.id !== productId);
    this.setProducts(filtered);
  }

  // ============================================================================
  // Opening Stock Methods
  // ============================================================================

  /**
   * Get opening stock for a specific date
   */
  getOpeningStock(date: string): StockData | null {
    const key = `${STORAGE_KEYS.OPENING_STOCK_PREFIX}${date}`;
    return this.get<StockData>(key);
  }

  /**
   * Set opening stock for a specific date
   */
  setOpeningStock(date: string, data: StockData): void {
    const key = `${STORAGE_KEYS.OPENING_STOCK_PREFIX}${date}`;
    this.set(key, data);
  }

  /**
   * Check if opening stock is saved for today
   */
  isOpeningStockSavedToday(): boolean {
    return this.get<boolean>(STORAGE_KEYS.OPENING_STOCK_SAVED_TODAY) === true;
  }

  /**
   * Mark opening stock as saved for today
   */
  markOpeningStockSavedToday(): void {
    this.set(STORAGE_KEYS.OPENING_STOCK_SAVED_TODAY, true);
  }

  /**
   * Clear opening stock saved flag (called on date change)
   */
  clearOpeningStockFlag(): void {
    this.remove(STORAGE_KEYS.OPENING_STOCK_SAVED_TODAY);
  }

  // ============================================================================
  // Closing Stock Methods
  // ============================================================================

  /**
   * Get closing stock for a specific date
   */
  getClosingStock(date: string): StockData | null {
    const key = `${STORAGE_KEYS.CLOSING_STOCK_PREFIX}${date}`;
    return this.get<StockData>(key);
  }

  /**
   * Set closing stock for a specific date
   */
  setClosingStock(date: string, data: StockData): void {
    const key = `${STORAGE_KEYS.CLOSING_STOCK_PREFIX}${date}`;
    this.set(key, data);
  }

  /**
   * Check if closing stock is saved for today
   */
  isClosingStockSavedToday(): boolean {
    return this.get<boolean>(STORAGE_KEYS.CLOSING_STOCK_SAVED_TODAY) === true;
  }

  /**
   * Mark closing stock as saved for today
   */
  markClosingStockSavedToday(): void {
    this.set(STORAGE_KEYS.CLOSING_STOCK_SAVED_TODAY, true);
  }

  /**
   * Clear closing stock saved flag (called on date change)
   */
  clearClosingStockFlag(): void {
    this.remove(STORAGE_KEYS.CLOSING_STOCK_SAVED_TODAY);
  }

  // ============================================================================
  // Date Management Methods
  // ============================================================================

  /**
   * Get the stored current date
   */
  getCurrentDate(): string | null {
    return this.get<string>(STORAGE_KEYS.CURRENT_DATE);
  }

  /**
   * Set the current date
   */
  setCurrentDate(date: string): void {
    this.set(STORAGE_KEYS.CURRENT_DATE, date);
  }

  /**
   * Check if date has changed and reset daily flags if needed
   */
  checkAndResetDailyFlags(): boolean {
    const today = new Date().toISOString().split('T')[0];
    const storedDate = this.getCurrentDate();

    if (storedDate !== today) {
      // Date has changed - reset daily flags
      this.clearOpeningStockFlag();
      this.clearClosingStockFlag();
      this.setCurrentDate(today);
      return true;
    }

    return false;
  }

  // ============================================================================
  // Metadata Methods
  // ============================================================================

  /**
   * Get last reset timestamp
   */
  getLastReset(): string | null {
    return this.get<string>(STORAGE_KEYS.LAST_RESET);
  }

  /**
   * Set last reset timestamp
   */
  setLastReset(timestamp: string): void {
    this.set(STORAGE_KEYS.LAST_RESET, timestamp);
  }

  /**
   * Get data version
   */
  getDataVersion(): string | null {
    return this.get<string>(STORAGE_KEYS.DATA_VERSION);
  }

  /**
   * Set data version
   */
  setDataVersion(version: string): void {
    this.set(STORAGE_KEYS.DATA_VERSION, version);
  }

  /**
   * Check if demo data is initialized
   */
  isInitialized(): boolean {
    return this.get<boolean>(STORAGE_KEYS.INITIALIZED) === true;
  }

  /**
   * Mark demo data as initialized
   */
  markInitialized(): void {
    this.set(STORAGE_KEYS.INITIALIZED, true);
  }

  /**
   * Clear initialized flag
   */
  clearInitialized(): void {
    this.remove(STORAGE_KEYS.INITIALIZED);
  }
}

/**
 * Singleton instance of StorageService
 * Import and use this instance throughout the application
 */
export const storageService = new StorageService();

/**
 * Export the class for testing purposes
 */
export default StorageService;
