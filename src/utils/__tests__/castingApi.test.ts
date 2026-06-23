import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  createCastingProduct,
  viewCastings,
  updateCastingQuantities,
  deleteCastingProduct,
  moveToProduction,
} from '../castingApi';
import { mockApi } from '../../services/mockApi';
import type { CostingRecord } from '../../types/mockData';

// Mock the mockApi module
vi.mock('../../services/mockApi', () => ({
  mockApi: {
    getInventory: vi.fn(),
    getCostings: vi.fn(),
    createCosting: vi.fn(),
    updateCosting: vi.fn(),
    deleteCosting: vi.fn(),
  },
}));

describe('castingApi with mockApi integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createCastingProduct', () => {
    it('should create a casting product using mockApi', async () => {
      // Mock inventory data
      const mockInventory = [
        {
          id: 'MAT001',
          name: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          cost: 180,
          available: 1000,
          minStockLimit: 100,
          defectiveQuantity: 0,
          gst: 18,
          gst_amount: 32.4,
          total_cost: 212.4,
          group_id: 'GRP001',
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ];

      const mockCreatedCosting: CostingRecord = {
        id: 'COST001',
        productName: 'Test Product',
        length: 0,
        width: 0,
        height: 0,
        materials: [
          {
            materialId: 'MAT001',
            materialName: 'Foam 32 Density',
            calculatedQuantity: 0,
            unit: 'kg',
            unitCost: 180,
            totalCost: 0,
          },
        ],
        totalCost: 100,
        createdBy: 'testuser',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(mockApi.getInventory).mockResolvedValue(mockInventory);
      vi.mocked(mockApi.getCostings).mockResolvedValue([mockCreatedCosting]);
      vi.mocked(mockApi.createCosting).mockResolvedValue();

      const payload = {
        product_name: 'Test Product',
        selected_items: ['Foam 32 Density'],
        username: 'testuser',
        labour_cost: 50,
        transport_cost: 30,
        other_cost: 20,
        wastage_percent: 5,
      };

      const result = await createCastingProduct(payload);

      expect(mockApi.getInventory).toHaveBeenCalled();
      expect(mockApi.createCosting).toHaveBeenCalled();
      expect(result.product_name).toBe('Test Product');
      expect(result.product_id).toBe('COST001');
    });

    it('should throw error if material not found', async () => {
      vi.mocked(mockApi.getInventory).mockResolvedValue([]);

      const payload = {
        product_name: 'Test Product',
        selected_items: ['Non-existent Material'],
        username: 'testuser',
        labour_cost: 0,
        transport_cost: 0,
        other_cost: 0,
        wastage_percent: 0,
      };

      await expect(createCastingProduct(payload)).rejects.toThrow('Material Non-existent Material not found');
    });
  });

  describe('viewCastings', () => {
    it('should list all casting products from mockApi', async () => {
      const mockCostings: CostingRecord[] = [
        {
          id: 'COST001',
          productName: 'Product 1',
          length: 6,
          width: 6,
          height: 8,
          materials: [
            {
              materialId: 'MAT001',
              materialName: 'Foam 32 Density',
              calculatedQuantity: 10,
              unit: 'kg',
              unitCost: 180,
              totalCost: 1800,
            },
          ],
          totalCost: 1800,
          createdBy: 'testuser',
          createdAt: new Date().toISOString(),
        },
      ];

      vi.mocked(mockApi.getCostings).mockResolvedValue(mockCostings);

      const result = await viewCastings();

      expect(mockApi.getCostings).toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0].product_id).toBe('COST001');
      expect(result[0].product_name).toBe('Product 1');
    });
  });

  describe('updateCastingQuantities', () => {
    it('should update material quantities using mockApi', async () => {
      const existingCosting: CostingRecord = {
        id: 'COST001',
        productName: 'Product 1',
        length: 6,
        width: 6,
        height: 8,
        materials: [
          {
            materialId: 'MAT001',
            materialName: 'Foam 32 Density',
            calculatedQuantity: 10,
            unit: 'kg',
            unitCost: 180,
            totalCost: 1800,
          },
        ],
        totalCost: 1800,
        createdBy: 'testuser',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(mockApi.getCostings).mockResolvedValue([existingCosting]);
      vi.mocked(mockApi.updateCosting).mockResolvedValue();

      const payload = {
        product_id: 'COST001',
        stock_needed: {
          'Foam 32 Density': 15,
        },
      };

      const result = await updateCastingQuantities(payload);

      expect(mockApi.getCostings).toHaveBeenCalled();
      expect(mockApi.updateCosting).toHaveBeenCalledWith('COST001', expect.any(Object));
      expect(result.product_id).toBe('COST001');
      expect(result.stock_needed['Foam 32 Density']).toBe(15);
    });

    it('should throw error if casting not found', async () => {
      vi.mocked(mockApi.getCostings).mockResolvedValue([]);

      const payload = {
        product_id: 'NONEXISTENT',
        stock_needed: {},
      };

      await expect(updateCastingQuantities(payload)).rejects.toThrow('not found');
    });
  });

  describe('deleteCastingProduct', () => {
    it('should delete casting product using mockApi', async () => {
      const existingCosting: CostingRecord = {
        id: 'COST001',
        productName: 'Product 1',
        length: 6,
        width: 6,
        height: 8,
        materials: [],
        totalCost: 1800,
        createdBy: 'testuser',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(mockApi.getCostings).mockResolvedValue([existingCosting]);
      vi.mocked(mockApi.deleteCosting).mockResolvedValue();

      const payload = {
        operation: 'delete',
        product_id: 'COST001',
        username: 'testuser',
      };

      const result = await deleteCastingProduct(payload);

      expect(mockApi.getCostings).toHaveBeenCalled();
      expect(mockApi.deleteCosting).toHaveBeenCalledWith('COST001');
      expect(result.message).toContain('deleted successfully');
    });
  });

  describe('moveToProduction', () => {
    it('should prepare casting for production', async () => {
      const existingCosting: CostingRecord = {
        id: 'COST001',
        productName: 'Product 1',
        length: 6,
        width: 6,
        height: 8,
        materials: [],
        totalCost: 1800,
        createdBy: 'testuser',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(mockApi.getCostings).mockResolvedValue([existingCosting]);

      const payload = {
        operation: 'move',
        product_id: 'COST001',
        username: 'testuser',
      };

      const result = await moveToProduction(payload);

      expect(mockApi.getCostings).toHaveBeenCalled();
      expect(result.message).toContain('ready to move to production');
    });
  });
});
