/**
 * Unit tests for GRN API methods
 * Tests createGRN, getGRNHistory, and inventory update logic
 * Requirements: 1.1, 1.4, 5.2, 11.2
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mockApi } from '../mockApi';
import { storageService } from '../storageService';
import { GRNRecord } from '../../types/mockData';

// Mock the storage service
vi.mock('../storageService', () => ({
  storageService: {
    getGRNs: vi.fn(),
    setGRNs: vi.fn(),
    getInventory: vi.fn(),
    setInventory: vi.fn(),
  },
}));

// Mock the mockData module
vi.mock('../mockData', () => ({
  mockGRNs: [
    {
      id: 'GRN001',
      grnNumber: 'GRN/2024/001',
      date: '2024-01-15',
      supplierId: 'SUP001',
      supplierName: 'ABC Foam Industries',
      materialId: 'MAT001',
      materialName: 'Foam 32 Density',
      quantity: 1000,
      unit: 'kg',
      rate: 180,
      gst: 18,
      totalAmount: 212400,
      createdBy: 'admin',
      createdAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 'GRN002',
      grnNumber: 'GRN/2024/002',
      date: '2024-01-20',
      supplierId: 'SUP002',
      supplierName: 'South India Fabrics',
      materialId: 'MAT002',
      materialName: 'Quilted Fabric',
      quantity: 500,
      unit: 'meters',
      rate: 120,
      gst: 12,
      totalAmount: 67200,
      createdBy: 'admin',
      createdAt: '2024-01-20T11:00:00Z',
    },
  ],
  mockMaterials: [
    {
      id: 'MAT001',
      name: 'Foam 32 Density',
      quantity: 5000,
      available: 3500,
      unit: 'kg',
      cost: 180,
      minStockLimit: 1000,
      defectiveQuantity: 50,
      gst: 18,
      gst_amount: 32.4,
      total_cost: 212.4,
      group_id: 'GRP001',
      updated_at: new Date().toISOString(),
      created_at: '2024-01-01T00:00:00Z',
    },
    {
      id: 'MAT002',
      name: 'Quilted Fabric',
      quantity: 2000,
      available: 1500,
      unit: 'meters',
      cost: 120,
      minStockLimit: 500,
      defectiveQuantity: 20,
      gst: 12,
      gst_amount: 14.4,
      total_cost: 134.4,
      group_id: 'GRP002',
      updated_at: new Date().toISOString(),
      created_at: '2024-01-01T00:00:00Z',
    },
  ],
  mockSuppliers: [],
  mockProducts: [],
  mockProduction: [],
  mockDispatches: [],
  mockWIP: [],
  generateId: vi.fn((prefix = '') => `${prefix}${Date.now()}`),
  simulateDelay: vi.fn(() => Promise.resolve()),
}));

describe('GRN API Methods', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createGRN', () => {
    it('should create a GRN record with auto-generated ID', async () => {
      // Arrange
      const newGRN: GRNRecord = {
        id: '',
        grnNumber: 'GRN/2024/003',
        date: '2024-02-01',
        supplierId: 'SUP001',
        supplierName: 'ABC Foam Industries',
        materialId: 'MAT001',
        materialName: 'Foam 32 Density',
        quantity: 2000,
        unit: 'kg',
        rate: 180,
        gst: 18,
        totalAmount: 424800,
        createdBy: 'admin',
        createdAt: '',
      };

      const mockGRNs = [
        {
          id: 'GRN001',
          grnNumber: 'GRN/2024/001',
          date: '2024-01-15',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 212400,
          createdBy: 'admin',
          createdAt: '2024-01-15T10:00:00Z',
        },
      ];

      const mockInventory = [
        {
          id: 'MAT001',
          name: 'Foam 32 Density',
          quantity: 5000,
          available: 3500,
          unit: 'kg',
          cost: 180,
          minStockLimit: 1000,
          defectiveQuantity: 50,
          gst: 18,
          gst_amount: 32.4,
          total_cost: 212.4,
          group_id: 'GRP001',
          updated_at: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue(mockGRNs);
      vi.mocked(storageService.getInventory).mockReturnValue(mockInventory);

      // Act
      await mockApi.createGRN(newGRN);

      // Assert
      expect(storageService.setGRNs).toHaveBeenCalled();
      const savedGRNs = vi.mocked(storageService.setGRNs).mock.calls[0][0];
      expect(savedGRNs.length).toBeGreaterThan(1); // At least the existing + new GRN
      const newGRNRecord = savedGRNs.find((g: GRNRecord) => g.grnNumber === 'GRN/2024/003');
      expect(newGRNRecord).toBeDefined();
      expect(newGRNRecord?.id).toBeTruthy(); // ID should be generated
      expect(newGRNRecord?.createdAt).toBeTruthy(); // Timestamp should be added
    });

    it('should update inventory when GRN is created (Requirement 11.2)', async () => {
      // Arrange
      const newGRN: GRNRecord = {
        id: 'GRN003',
        grnNumber: 'GRN/2024/003',
        date: '2024-02-01',
        supplierId: 'SUP001',
        supplierName: 'ABC Foam Industries',
        materialId: 'MAT001',
        materialName: 'Foam 32 Density',
        quantity: 1500,
        unit: 'kg',
        rate: 180,
        gst: 18,
        totalAmount: 318600,
        createdBy: 'admin',
        createdAt: '2024-02-01T09:00:00Z',
      };

      const mockInventory = [
        {
          id: 'MAT001',
          name: 'Foam 32 Density',
          quantity: 5000,
          available: 3500,
          unit: 'kg',
          cost: 180,
          minStockLimit: 1000,
          defectiveQuantity: 50,
          gst: 18,
          gst_amount: 32.4,
          total_cost: 212.4,
          group_id: 'GRP001',
          updated_at: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue([]);
      vi.mocked(storageService.getInventory).mockReturnValue(mockInventory);

      // Act
      await mockApi.createGRN(newGRN);

      // Assert - Verify inventory was updated
      expect(storageService.setInventory).toHaveBeenCalled();
      const savedInventory = vi.mocked(storageService.setInventory).mock.calls[0][0];
      const updatedMaterial = savedInventory.find((m: any) => m.id === 'MAT001');
      expect(updatedMaterial.available).toBe(3500 + 1500); // Original + GRN quantity
      expect(updatedMaterial.quantity).toBe(5000 + 1500);
    });

    it('should preserve existing GRN ID if provided', async () => {
      // Arrange
      const newGRN: GRNRecord = {
        id: 'CUSTOM_GRN_ID',
        grnNumber: 'GRN/2024/999',
        date: '2024-02-01',
        supplierId: 'SUP001',
        supplierName: 'ABC Foam Industries',
        materialId: 'MAT001',
        materialName: 'Foam 32 Density',
        quantity: 500,
        unit: 'kg',
        rate: 180,
        gst: 18,
        totalAmount: 106200,
        createdBy: 'admin',
        createdAt: '2024-02-01T09:00:00Z',
      };

      vi.mocked(storageService.getGRNs).mockReturnValue([]);
      vi.mocked(storageService.getInventory).mockReturnValue([
        {
          id: 'MAT001',
          name: 'Foam 32 Density',
          quantity: 5000,
          available: 3500,
          unit: 'kg',
          cost: 180,
          minStockLimit: 1000,
          defectiveQuantity: 50,
          gst: 18,
          gst_amount: 32.4,
          total_cost: 212.4,
          group_id: 'GRP001',
          updated_at: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
        },
      ]);

      // Act
      await mockApi.createGRN(newGRN);

      // Assert
      const savedGRNs = vi.mocked(storageService.setGRNs).mock.calls[0][0];
      const customGRN = savedGRNs.find((g: GRNRecord) => g.grnNumber === 'GRN/2024/999');
      expect(customGRN).toBeDefined();
      expect(customGRN?.id).toBe('CUSTOM_GRN_ID');
    });
  });

  describe('getGRNHistory', () => {
    it('should return all GRN records when no date range provided', async () => {
      // Arrange
      const mockGRNs = [
        {
          id: 'GRN001',
          grnNumber: 'GRN/2024/001',
          date: '2024-01-15',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 212400,
          createdBy: 'admin',
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: 'GRN002',
          grnNumber: 'GRN/2024/002',
          date: '2024-01-20',
          supplierId: 'SUP002',
          supplierName: 'South India Fabrics',
          materialId: 'MAT002',
          materialName: 'Quilted Fabric',
          quantity: 500,
          unit: 'meters',
          rate: 120,
          gst: 12,
          totalAmount: 67200,
          createdBy: 'admin',
          createdAt: '2024-01-20T11:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue(mockGRNs);

      // Act
      const result = await mockApi.getGRNHistory();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('GRN002'); // Should be sorted by date descending
      expect(result[1].id).toBe('GRN001');
    });

    it('should filter GRN records by date range', async () => {
      // Arrange
      const mockGRNs = [
        {
          id: 'GRN001',
          grnNumber: 'GRN/2024/001',
          date: '2024-01-15',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 212400,
          createdBy: 'admin',
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: 'GRN002',
          grnNumber: 'GRN/2024/002',
          date: '2024-01-20',
          supplierId: 'SUP002',
          supplierName: 'South India Fabrics',
          materialId: 'MAT002',
          materialName: 'Quilted Fabric',
          quantity: 500,
          unit: 'meters',
          rate: 120,
          gst: 12,
          totalAmount: 67200,
          createdBy: 'admin',
          createdAt: '2024-01-20T11:00:00Z',
        },
        {
          id: 'GRN003',
          grnNumber: 'GRN/2024/003',
          date: '2024-02-01',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1500,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 318600,
          createdBy: 'admin',
          createdAt: '2024-02-01T09:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue(mockGRNs);

      // Act
      const result = await mockApi.getGRNHistory('2024-01-18', '2024-01-31');

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('GRN002');
    });

    it('should filter by start date only', async () => {
      // Arrange
      const mockGRNs = [
        {
          id: 'GRN001',
          grnNumber: 'GRN/2024/001',
          date: '2024-01-15',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 212400,
          createdBy: 'admin',
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: 'GRN002',
          grnNumber: 'GRN/2024/002',
          date: '2024-01-20',
          supplierId: 'SUP002',
          supplierName: 'South India Fabrics',
          materialId: 'MAT002',
          materialName: 'Quilted Fabric',
          quantity: 500,
          unit: 'meters',
          rate: 120,
          gst: 12,
          totalAmount: 67200,
          createdBy: 'admin',
          createdAt: '2024-01-20T11:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue(mockGRNs);

      // Act
      const result = await mockApi.getGRNHistory('2024-01-20');

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('GRN002');
    });

    it('should filter by end date only', async () => {
      // Arrange
      const mockGRNs = [
        {
          id: 'GRN001',
          grnNumber: 'GRN/2024/001',
          date: '2024-01-15',
          supplierId: 'SUP001',
          supplierName: 'ABC Foam Industries',
          materialId: 'MAT001',
          materialName: 'Foam 32 Density',
          quantity: 1000,
          unit: 'kg',
          rate: 180,
          gst: 18,
          totalAmount: 212400,
          createdBy: 'admin',
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: 'GRN002',
          grnNumber: 'GRN/2024/002',
          date: '2024-01-20',
          supplierId: 'SUP002',
          supplierName: 'South India Fabrics',
          materialId: 'MAT002',
          materialName: 'Quilted Fabric',
          quantity: 500,
          unit: 'meters',
          rate: 120,
          gst: 12,
          totalAmount: 67200,
          createdBy: 'admin',
          createdAt: '2024-01-20T11:00:00Z',
        },
      ];

      vi.mocked(storageService.getGRNs).mockReturnValue(mockGRNs);

      // Act
      const result = await mockApi.getGRNHistory(undefined, '2024-01-16');

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('GRN001');
    });
  });

  describe('GRN and inventory integration', () => {
    it('should maintain data consistency when creating multiple GRNs', async () => {
      // Arrange
      const initialInventory = [
        {
          id: 'MAT001',
          name: 'Foam 32 Density',
          quantity: 5000,
          available: 3500,
          unit: 'kg',
          cost: 180,
          minStockLimit: 1000,
          defectiveQuantity: 50,
          gst: 18,
          gst_amount: 32.4,
          total_cost: 212.4,
          group_id: 'GRP001',
          updated_at: new Date().toISOString(),
          created_at: '2024-01-01T00:00:00Z',
        },
      ];

      let currentGRNs: GRNRecord[] = [];
      let currentInventory = [...initialInventory];

      vi.mocked(storageService.getGRNs).mockImplementation(() => currentGRNs);
      vi.mocked(storageService.setGRNs).mockImplementation((grns) => {
        currentGRNs = grns;
      });
      vi.mocked(storageService.getInventory).mockImplementation(() => currentInventory);
      vi.mocked(storageService.setInventory).mockImplementation((inv) => {
        currentInventory = inv;
      });

      const grn1: GRNRecord = {
        id: 'GRN001',
        grnNumber: 'GRN/2024/001',
        date: '2024-01-15',
        supplierId: 'SUP001',
        supplierName: 'ABC Foam Industries',
        materialId: 'MAT001',
        materialName: 'Foam 32 Density',
        quantity: 1000,
        unit: 'kg',
        rate: 180,
        gst: 18,
        totalAmount: 212400,
        createdBy: 'admin',
        createdAt: '2024-01-15T10:00:00Z',
      };

      const grn2: GRNRecord = {
        id: 'GRN003',
        grnNumber: 'GRN/2024/003',
        date: '2024-01-16',
        supplierId: 'SUP001',
        supplierName: 'ABC Foam Industries',
        materialId: 'MAT001',
        materialName: 'Foam 32 Density',
        quantity: 500,
        unit: 'kg',
        rate: 180,
        gst: 18,
        totalAmount: 106200,
        createdBy: 'admin',
        createdAt: '2024-01-16T10:00:00Z',
      };

      // Act
      await mockApi.createGRN(grn1);
      await mockApi.createGRN(grn2);

      // Assert
      const grnsWithGrn1 = currentGRNs.filter((g) => g.grnNumber === 'GRN/2024/001');
      const grnsWithGrn2 = currentGRNs.filter((g) => g.grnNumber === 'GRN/2024/003');
      expect(grnsWithGrn1).toHaveLength(1);
      expect(grnsWithGrn2).toHaveLength(1);
      const material = currentInventory.find((m) => m.id === 'MAT001');
      expect(material?.available).toBe(3500 + 1000 + 500); // Initial + GRN1 + GRN2
      expect(material?.quantity).toBe(5000 + 1000 + 500);
    });
  });
});
