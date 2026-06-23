/**
 * Unit Tests for MockAPI Service
 * 
 * These tests verify:
 * - Data merging logic (localStorage overrides base data)
 * - Async delays are working
 * - Unique ID generation
 * - CRUD operations for all entities
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockApi } from '../mockApi';
import { storageService } from '../storageService';

describe('MockAPI Service - Data Merging Logic', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    storageService.clear();
  });

  describe('Inventory Operations', () => {
    it('should return base inventory when no localStorage data exists', async () => {
      const inventory = await mockApi.getInventory();
      
      expect(inventory).toBeDefined();
      expect(Array.isArray(inventory)).toBe(true);
      expect(inventory.length).toBeGreaterThan(0);
    });

    it('should merge localStorage data with base data', async () => {
      // Get base inventory
      const baseInventory = await mockApi.getInventory();
      const firstItem = baseInventory[0];
      
      // Modify first item
      const modified = {
        ...firstItem,
        quantity: 9999,
        available: 8888,
      };
      
      // Save to localStorage
      storageService.setInventory([modified]);
      
      // Fetch merged data
      const mergedInventory = await mockApi.getInventory();
      const mergedItem = mergedInventory.find(m => m.id === firstItem.id);
      
      // Verify localStorage data takes precedence
      expect(mergedItem?.quantity).toBe(9999);
      expect(mergedItem?.available).toBe(8888);
    });

    it('should update stock quantities', async () => {
      const inventory = await mockApi.getInventory();
      const material = inventory[0];
      const originalQuantity = material.available;
      
      // Update stock
      await mockApi.updateStock(material.id, 100);
      
      // Verify update
      const updated = await mockApi.getMaterial(material.id);
      expect(updated?.available).toBe(originalQuantity + 100);
    });
  });

  describe('Product Operations', () => {
    it('should return merged products', async () => {
      const products = await mockApi.getProducts();
      
      expect(products).toBeDefined();
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
    });

    it('should add new product and persist to localStorage', async () => {
      const newProduct = {
        id: 'TEST_PROD_001',
        name: 'Test Product',
        inventory: 100,
        maxProduce: 50,
        originalMaxProduce: 50,
        productionCostTotal: 1000,
        productionCostBreakdown: {},
        stockNeeded: {},
        createdAt: new Date().toISOString(),
        materials: [],
        wastageAmount: 0,
        wastagePercent: 0,
        labourCost: 100,
        transportCost: 50,
        otherCost: 25,
        totalCost: 1175,
        groupChain: {},
      };
      
      await mockApi.addProduct(newProduct);
      
      const products = await mockApi.getProducts();
      const added = products.find(p => p.id === 'TEST_PROD_001');
      
      expect(added).toBeDefined();
      expect(added?.name).toBe('Test Product');
    });
  });

  describe('Async Delays', () => {
    it('should simulate realistic network delays', async () => {
      const startTime = Date.now();
      
      await mockApi.getInventory();
      
      const elapsed = Date.now() - startTime;
      
      // Should have at least 50ms delay
      expect(elapsed).toBeGreaterThanOrEqual(50);
      // Should not exceed 250ms (200ms max + buffer)
      expect(elapsed).toBeLessThan(250);
    });
  });

  describe('Unique ID Generation', () => {
    it('should generate unique IDs for GRN records', async () => {
      const grn1 = {
        grnNumber: 'GRN001',
        date: '2024-01-01',
        supplierId: 'SUP001',
        supplierName: 'Test Supplier',
        materialId: 'MAT001',
        materialName: 'Test Material',
        quantity: 100,
        unit: 'kg',
        rate: 50,
        gst: 18,
        totalAmount: 5900,
        createdBy: 'admin',
      } as any;
      
      const grn2 = { ...grn1 };
      
      await mockApi.createGRN(grn1);
      await mockApi.createGRN(grn2);
      
      const grns = await mockApi.getGRNs();
      const createdGRNs = grns.filter(g => g.grnNumber === 'GRN001');
      
      // Should have unique IDs
      expect(createdGRNs.length).toBeGreaterThanOrEqual(2);
      expect(createdGRNs[0].id).not.toBe(createdGRNs[1].id);
    });
  });

  describe('Data Merging Strategy', () => {
    it('should prioritize localStorage over base data for matching IDs', async () => {
      // Get base data
      const baseSuppliers = await mockApi.getSuppliers();
      const firstSupplier = baseSuppliers[0];
      
      // Modify in localStorage
      const modifiedSupplier = {
        ...firstSupplier,
        name: 'Modified Supplier Name',
        contact: '+91 99999 99999',
      };
      
      storageService.setSuppliers([modifiedSupplier]);
      
      // Fetch merged data
      const merged = await mockApi.getSuppliers();
      const found = merged.find(s => s.id === firstSupplier.id);
      
      // localStorage should take precedence
      expect(found?.name).toBe('Modified Supplier Name');
      expect(found?.contact).toBe('+91 99999 99999');
    });

    it('should append new records to base data', async () => {
      const baseDispatches = await mockApi.getDispatches();
      const baseCount = baseDispatches.length;
      
      const newDispatch = {
        dispatchNumber: 'DISP_TEST_001',
        date: '2024-01-15',
        productId: 'PROD001',
        productName: 'Test Product',
        quantity: 50,
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      await mockApi.createDispatch(newDispatch);
      
      const afterAdd = await mockApi.getDispatches();
      
      expect(afterAdd.length).toBe(baseCount + 1);
    });
  });

  describe('Opening/Closing Stock Operations', () => {
    it('should save and retrieve opening stock by date', async () => {
      const stockData = {
        date: '2024-01-01',
        materials: [],
        products: [],
        totalMaterialValue: 0,
        totalProductValue: 0,
        totalValue: 0,
        savedBy: 'admin',
        savedAt: new Date().toISOString(),
      };
      
      await mockApi.saveOpeningStock('2024-01-01', stockData);
      const retrieved = await mockApi.getOpeningStock('2024-01-01');
      
      expect(retrieved).toBeDefined();
      expect(retrieved?.date).toBe('2024-01-01');
    });

    it('should save and retrieve closing stock by date', async () => {
      const stockData = {
        date: '2024-01-01',
        materials: [],
        products: [],
        totalMaterialValue: 0,
        totalProductValue: 0,
        totalValue: 0,
        savedBy: 'admin',
        savedAt: new Date().toISOString(),
      };
      
      await mockApi.saveClosingStock('2024-01-01', stockData);
      const retrieved = await mockApi.getClosingStock('2024-01-01');
      
      expect(retrieved).toBeDefined();
      expect(retrieved?.date).toBe('2024-01-01');
    });
  });

  describe('Dispatch Operations with Inventory Validation', () => {
    it('should validate finished goods inventory before dispatch', async () => {
      const products = await mockApi.getProducts();
      const product = products[0];
      
      const dispatch = {
        dispatchNumber: 'DISP_TEST_001',
        date: '2024-01-15',
        productId: product.id,
        productName: product.name,
        quantity: product.inventory + 100, // Request more than available
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      // Should throw error for insufficient inventory
      await expect(mockApi.createDispatch(dispatch)).rejects.toThrow(/Insufficient inventory/);
    });

    it('should reduce finished goods inventory on successful dispatch', async () => {
      const products = await mockApi.getProducts();
      const product = products[0];
      const originalInventory = product.inventory;
      const dispatchQuantity = Math.min(10, product.inventory); // Dispatch 10 or less if not available
      
      const dispatch = {
        dispatchNumber: 'DISP_TEST_002',
        date: '2024-01-15',
        productId: product.id,
        productName: product.name,
        quantity: dispatchQuantity,
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      await mockApi.createDispatch(dispatch);
      
      // Verify inventory was reduced
      const updatedProduct = await mockApi.getProduct(product.id);
      expect(updatedProduct?.inventory).toBe(originalInventory - dispatchQuantity);
    });

    it('should create dispatch record and persist to storage', async () => {
      const products = await mockApi.getProducts();
      const product = products.find(p => p.inventory > 0);
      
      if (!product) {
        throw new Error('No product with inventory found for testing');
      }
      
      const dispatch = {
        dispatchNumber: 'DISP_TEST_003',
        date: '2024-01-15',
        productId: product.id,
        productName: product.name,
        quantity: 1,
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      await mockApi.createDispatch(dispatch);
      
      // Verify dispatch record was created
      const dispatches = await mockApi.getDispatches();
      const created = dispatches.find(d => d.dispatchNumber === 'DISP_TEST_003');
      
      expect(created).toBeDefined();
      expect(created?.productId).toBe(product.id);
      expect(created?.quantity).toBe(1);
    });

    it('should support date range filtering for dispatch history', async () => {
      // Create dispatches with different dates
      const products = await mockApi.getProducts();
      const product = products.find(p => p.inventory > 20);
      
      if (!product) {
        throw new Error('No product with sufficient inventory found for testing');
      }
      
      const dispatch1 = {
        dispatchNumber: 'DISP_FILTER_001',
        date: '2024-01-10',
        productId: product.id,
        productName: product.name,
        quantity: 1,
        destination: 'Test Destination 1',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      const dispatch2 = {
        dispatchNumber: 'DISP_FILTER_002',
        date: '2024-01-20',
        productId: product.id,
        productName: product.name,
        quantity: 1,
        destination: 'Test Destination 2',
        vehicleNumber: 'TN-01-AB-5678',
        driverName: 'Test Driver 2',
        dispatchedBy: 'admin',
      } as any;
      
      await mockApi.createDispatch(dispatch1);
      await mockApi.createDispatch(dispatch2);
      
      // Filter by date range
      const filtered = await mockApi.getDispatchHistory('2024-01-15', '2024-01-25');
      
      // Should only include dispatch2
      const inRange = filtered.filter(d => 
        d.dispatchNumber === 'DISP_FILTER_001' || d.dispatchNumber === 'DISP_FILTER_002'
      );
      
      expect(inRange.length).toBeGreaterThanOrEqual(1);
      expect(inRange.some(d => d.dispatchNumber === 'DISP_FILTER_002')).toBe(true);
    });

    it('should throw error when product not found', async () => {
      const dispatch = {
        dispatchNumber: 'DISP_TEST_004',
        date: '2024-01-15',
        productId: 'INVALID_PRODUCT_ID',
        productName: 'Invalid Product',
        quantity: 10,
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      await expect(mockApi.createDispatch(dispatch)).rejects.toThrow(/not found/);
    });

    it('should generate unique dispatch IDs', async () => {
      const products = await mockApi.getProducts();
      const product = products.find(p => p.inventory > 10);
      
      if (!product) {
        throw new Error('No product with sufficient inventory found for testing');
      }
      
      const dispatch1 = {
        dispatchNumber: 'DISP_ID_001',
        date: '2024-01-15',
        productId: product.id,
        productName: product.name,
        quantity: 1,
        destination: 'Test Destination',
        vehicleNumber: 'TN-01-AB-1234',
        driverName: 'Test Driver',
        dispatchedBy: 'admin',
      } as any;
      
      const dispatch2 = { ...dispatch1, dispatchNumber: 'DISP_ID_002' };
      
      await mockApi.createDispatch(dispatch1);
      await mockApi.createDispatch(dispatch2);
      
      const dispatches = await mockApi.getDispatches();
      const created = dispatches.filter(d => 
        d.dispatchNumber === 'DISP_ID_001' || d.dispatchNumber === 'DISP_ID_002'
      );
      
      expect(created.length).toBe(2);
      expect(created[0].id).not.toBe(created[1].id);
    });

    it('getDispatchHistory should be an alias for getDispatches', async () => {
      const result1 = await mockApi.getDispatches();
      const result2 = await mockApi.getDispatchHistory();
      
      expect(result1.length).toBe(result2.length);
    });
  });
});
