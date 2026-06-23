/**
 * Unit tests for MockAPI Production Methods
 * Tests task 6.4 implementation: createProduction, getProductionHistory, undoProduction
 * Note: WIP functionality has been removed - production goes directly to finished goods
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { mockApi } from '../mockApi';
import { storageService } from '../storageService';

// Mock storage service completely
vi.mock('../storageService', () => ({
  storageService: {
    getProduction: vi.fn(() => []),
    setProduction: vi.fn(),
    getProducts: vi.fn(() => []),
    setProducts: vi.fn(),
    getInventory: vi.fn(() => []),
    setInventory: vi.fn(),
    getSuppliers: vi.fn(() => []),
    getCostings: vi.fn(() => []),
    getGRNs: vi.fn(() => []),
    getDispatches: vi.fn(() => []),
  },
}));

// Mock the mock data to return empty arrays by default
vi.mock('../mockData', async () => {
  const actual = await vi.importActual('../mockData');
  return {
    ...(actual as any),
    mockSuppliers: [],
    mockMaterials: [],
    mockProducts: [],
    mockGRNs: [],
    mockProduction: [],
    mockDispatches: [],
  };
});

describe('MockAPI Production Methods - Task 6.4', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('createProduction() - Material Consumption Logic', () => {
    it('should successfully create production with material validation', async () => {
      // Setup test data
      const testProduct = {
        id: 'TEST_PROD',
        name: 'Test Product',
        inventory: 0,
        maxProduce: 100,
        originalMaxProduce: 100,
        productionCostTotal: 1000,
        productionCostBreakdown: {},
        stockNeeded: {},
        createdAt: new Date().toISOString(),
        materials: [
          {
            materialName: 'Test Material',
            materialId: 'TEST_MAT',
            quantity: 10,
            groupChain: ['Test'],
          },
        ],
        wastageAmount: 0,
        wastagePercent: 0,
        labourCost: 0,
        transportCost: 0,
        otherCost: 0,
        totalCost: 1000,
        groupChain: {},
      };

      const testInventory = [
        {
          id: 'TEST_MAT',
          name: 'Test Material',
          quantity: 1000,
          unit: 'kg',
          cost: 100,
          available: 1000,
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 18,
          total_cost: 118,
          group_id: 'TEST_GRP',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      vi.mocked(storageService.getProducts).mockReturnValue([testProduct]);
      vi.mocked(storageService.getInventory).mockReturnValue(testInventory);

      // Execute
      const result = await mockApi.createProduction('TEST_PROD', 5, 'testuser', 1000);

      // Verify success response
      expect(result.message).toBe('Production successful');
      expect(result.can_produce).toBe(true);
      expect(result.quantity_produced).toBe(5);
      expect(result.production_cost_per_unit).toBe(1000);
      expect(result.total_production_cost).toBe(5000);
    });

    it('should return error when product not found', async () => {
      vi.mocked(storageService.getProducts).mockReturnValue([]);

      const result = await mockApi.createProduction('NONEXISTENT', 10, 'testuser', 1000);

      expect(result.message).toBe('Product not found');
      expect(result.can_produce).toBe(false);
    });

    it('should return error when materials are insufficient', async () => {
      const testProduct = {
        id: 'TEST_PROD',
        name: 'Test Product',
        inventory: 0,
        maxProduce: 100,
        originalMaxProduce: 100,
        productionCostTotal: 1000,
        productionCostBreakdown: {},
        stockNeeded: {},
        createdAt: new Date().toISOString(),
        materials: [
          {
            materialName: 'Test Material',
            materialId: 'TEST_MAT',
            quantity: 100, // Need 100 per unit
            groupChain: ['Test'],
          },
        ],
        wastageAmount: 0,
        wastagePercent: 0,
        labourCost: 0,
        transportCost: 0,
        otherCost: 0,
        totalCost: 1000,
        groupChain: {},
      };

      const testInventory = [
        {
          id: 'TEST_MAT',
          name: 'Test Material',
          quantity: 50,
          unit: 'kg',
          cost: 100,
          available: 50, // Only 50 available, need 1000 (100 * 10)
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 18,
          total_cost: 118,
          group_id: 'TEST_GRP',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      vi.mocked(storageService.getProducts).mockReturnValue([testProduct]);
      vi.mocked(storageService.getInventory).mockReturnValue(testInventory);

      const result = await mockApi.createProduction('TEST_PROD', 10, 'testuser', 1000);

      expect(result.message).toBe('Insufficient materials to complete production');
      expect(result.can_produce).toBe(false);
      expect(result.insufficient_materials).toBeDefined();
      expect(result.insufficient_materials?.length).toBeGreaterThan(0);
    });

    it('should save production record with Completed status', async () => {
      const testProduct = {
        id: 'TEST_PROD',
        name: 'Test Product',
        inventory: 0,
        maxProduce: 100,
        originalMaxProduce: 100,
        productionCostTotal: 1000,
        productionCostBreakdown: {},
        stockNeeded: {},
        createdAt: new Date().toISOString(),
        materials: [
          {
            materialName: 'Test Material',
            materialId: 'TEST_MAT',
            quantity: 10,
            groupChain: ['Test'],
          },
        ],
        wastageAmount: 0,
        wastagePercent: 0,
        labourCost: 0,
        transportCost: 0,
        otherCost: 0,
        totalCost: 1000,
        groupChain: {},
      };

      const testInventory = [
        {
          id: 'TEST_MAT',
          name: 'Test Material',
          quantity: 1000,
          unit: 'kg',
          cost: 100,
          available: 1000,
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 18,
          total_cost: 118,
          group_id: 'TEST_GRP',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      vi.mocked(storageService.getProducts).mockReturnValue([testProduct]);
      vi.mocked(storageService.getInventory).mockReturnValue(testInventory);

      await mockApi.createProduction('TEST_PROD', 5, 'testuser', 1000);

      // Verify production was saved
      expect(storageService.setProduction).toHaveBeenCalled();
      
      // Get the production record that was saved
      const savedProductionCalls = vi.mocked(storageService.setProduction).mock.calls;
      expect(savedProductionCalls.length).toBeGreaterThan(0);
      
      const savedProduction = savedProductionCalls[savedProductionCalls.length - 1][0];
      expect(savedProduction.length).toBe(1);
      
      const record = savedProduction[0];
      expect(record.productId).toBe('TEST_PROD');
      expect(record.quantityProduced).toBe(5);
      expect(record.status).toBe('Completed');
    });

    it('should update product inventory when production is created', async () => {
      const testProduct = {
        id: 'TEST_PROD',
        name: 'Test Product',
        inventory: 0,
        maxProduce: 100,
        originalMaxProduce: 100,
        productionCostTotal: 1000,
        productionCostBreakdown: {},
        stockNeeded: {},
        createdAt: new Date().toISOString(),
        materials: [
          {
            materialName: 'Test Material',
            materialId: 'TEST_MAT',
            quantity: 10,
            groupChain: ['Test'],
          },
        ],
        wastageAmount: 0,
        wastagePercent: 0,
        labourCost: 0,
        transportCost: 0,
        otherCost: 0,
        totalCost: 1000,
        groupChain: {},
      };

      const testInventory = [
        {
          id: 'TEST_MAT',
          name: 'Test Material',
          quantity: 1000,
          unit: 'kg',
          cost: 100,
          available: 1000,
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 18,
          total_cost: 118,
          group_id: 'TEST_GRP',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      vi.mocked(storageService.getProducts).mockReturnValue([testProduct]);
      vi.mocked(storageService.getInventory).mockReturnValue(testInventory);

      await mockApi.createProduction('TEST_PROD', 5, 'testuser', 1000);

      // Verify products were updated (finished goods inventory increased)
      expect(storageService.setProducts).toHaveBeenCalled();
      
      const savedProductsCalls = vi.mocked(storageService.setProducts).mock.calls;
      const savedProducts = savedProductsCalls[savedProductsCalls.length - 1][0];
      
      expect(savedProducts.length).toBe(1);
      expect(savedProducts[0].inventory).toBe(5); // Production added to finished goods
    });
  });

  describe('getProductionHistory()', () => {
    it('should return empty items when no production records exist', async () => {
      vi.mocked(storageService.getProduction).mockReturnValue([]);

      const result = await mockApi.getProductionHistory();

      expect(result.items).toBeDefined();
      expect(Array.isArray(result.items)).toBe(true);
      expect(result.items.length).toBe(0);
    });

    it('should return production records in correct format', async () => {
      const testProduction = [
        {
          id: 'TEST_PROD_REC',
          productId: 'TEST_PROD',
          productName: 'Test Product',
          quantityProduced: 10,
          productionCostPerUnit: 1000,
          totalProductionCost: 10000,
          status: 'Completed' as const,
          materialConsumption: [],
          createdBy: 'testuser',
          createdAt: new Date().toISOString(),
        },
      ];

      vi.mocked(storageService.getProduction).mockReturnValue(testProduction);

      const result = await mockApi.getProductionHistory();

      expect(result.items.length).toBe(1);
      expect(result.items[0].push_id).toBe('TEST_PROD_REC');
      expect(result.items[0].product_name).toBe('Test Product');
      expect(result.items[0].quantity).toBe(10);
      expect(result.items[0].status).toBe('ACTIVE');
    });
  });

  describe('undoProduction()', () => {
    it('should return error when production record not found', async () => {
      vi.mocked(storageService.getProduction).mockReturnValue([]);

      const result = await mockApi.undoProduction('NONEXISTENT', 'testuser');

      expect(result.message).toBe('Production record not found');
      expect(result.can_produce).toBe(false);
    });

    it('should successfully undo production and restore materials', async () => {
      const testProduction = [
        {
          id: 'TEST_PROD_REC',
          productId: 'TEST_PROD',
          productName: 'Test Product',
          quantityProduced: 10,
          productionCostPerUnit: 1000,
          totalProductionCost: 10000,
          status: 'Completed' as const,
          materialConsumption: [
            {
              materialId: 'TEST_MAT',
              materialName: 'Test Material',
              quantityConsumed: 100,
              unit: 'kg',
              costPerUnit: 100,
              totalCost: 10000,
            },
          ],
          createdBy: 'testuser',
          createdAt: new Date().toISOString(),
        },
      ];

      const testInventory = [
        {
          id: 'TEST_MAT',
          name: 'Test Material',
          quantity: 900, // Already consumed 100
          unit: 'kg',
          cost: 100,
          available: 900,
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 18,
          total_cost: 118,
          group_id: 'TEST_GRP',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      const testProducts = [
        {
          id: 'TEST_PROD',
          name: 'Test Product',
          inventory: 10, // 10 units produced
          maxProduce: 100,
          originalMaxProduce: 100,
          productionCostTotal: 1000,
          productionCostBreakdown: {},
          stockNeeded: {},
          createdAt: new Date().toISOString(),
          materials: [],
          wastageAmount: 0,
          wastagePercent: 0,
          labourCost: 0,
          transportCost: 0,
          otherCost: 0,
          totalCost: 1000,
          groupChain: {},
        },
      ];

      vi.mocked(storageService.getProduction).mockReturnValue(testProduction);
      vi.mocked(storageService.getInventory).mockReturnValue(testInventory);
      vi.mocked(storageService.getProducts).mockReturnValue(testProducts);

      const result = await mockApi.undoProduction('TEST_PROD_REC', 'testuser');

      expect(result.message).toBe('Production undone successfully');
      expect(result.status).toBe('success');
      
      // Verify materials were restored
      expect(storageService.setInventory).toHaveBeenCalled();
      
      // Verify production was removed
      expect(storageService.setProduction).toHaveBeenCalled();
      
      // Verify product inventory was reduced
      expect(storageService.setProducts).toHaveBeenCalled();
    });
  });
});
