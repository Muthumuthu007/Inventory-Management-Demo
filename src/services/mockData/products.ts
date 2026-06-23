/**
 * Mock Product Data
 * 
 * Provides realistic mattress product definitions for the demo application.
 * Includes bill of materials, costing information, and inventory levels.
 */

import type { Product } from '@/types/mockData';

/**
 * Mock product records
 * 
 * 5 realistic mattress products with complete bill of materials:
 * - Comfort Plus 6x6
 * - Royal Sleep 6x5
 * - Premium Orthopedic 6x6
 * - Hotel Collection 6x4
 * - Luxury Comfort 5x6
 * 
 * Each product includes:
 * - Bill of materials with quantities
 * - Production costing breakdown
 * - Current inventory levels
 * - Wastage percentages
 * - Labor and overhead costs
 */
export const mockProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Comfort Plus 6x6',
    inventory: 150,
    maxProduce: 45,
    originalMaxProduce: 45,
    productionCostTotal: 2850,
    productionCostBreakdown: {
      MAT001: 2160, // Foam 32 Density
      MAT004: 680,  // Quilted Fabric
      MAT006: 96,   // Border Tape
      MAT008: 140,  // Thread
    },
    stockNeeded: {
      MAT001: 12,  // 12 kg foam per mattress
      MAT004: 8,   // 8 meters fabric
      MAT006: 8,   // 8 meters border tape
      MAT008: 0.5, // 0.5 kg thread
    },
    createdAt: '2024-01-01T00:00:00Z',
    materials: [
      { materialName: 'Foam 32 Density', materialId: 'MAT001', quantity: 12, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Quilted Fabric', materialId: 'MAT004', quantity: 8, groupChain: ['Fabric', 'Raw Materials'] },
      { materialName: 'Border Tape', materialId: 'MAT006', quantity: 8, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Thread', materialId: 'MAT008', quantity: 0.5, groupChain: ['Components', 'Raw Materials'] },
    ],
    wastageAmount: 50,
    wastagePercent: 2,
    labourCost: 200,
    transportCost: 50,
    otherCost: 100,
    totalCost: 3250,
    groupChain: {
      MAT001: 'Foam',
      MAT004: 'Fabric',
      MAT006: 'Components',
      MAT008: 'Components',
    },
  },
  {
    id: 'PROD002',
    name: 'Royal Sleep 6x5',
    inventory: 120,
    maxProduce: 50,
    originalMaxProduce: 50,
    productionCostTotal: 2400,
    productionCostBreakdown: {
      MAT002: 1760, // Foam 40 Density
      MAT005: 637,  // Knitted Fabric
      MAT006: 80,   // Border Tape
      MAT008: 112,  // Thread
    },
    stockNeeded: {
      MAT002: 8,   // 8 kg foam per mattress
      MAT005: 6,   // 6 meters fabric
      MAT006: 6.5, // 6.5 meters border tape
      MAT008: 0.4, // 0.4 kg thread
    },
    createdAt: '2024-01-01T00:00:00Z',
    materials: [
      { materialName: 'Foam 40 Density', materialId: 'MAT002', quantity: 8, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Knitted Fabric', materialId: 'MAT005', quantity: 6, groupChain: ['Fabric', 'Raw Materials'] },
      { materialName: 'Border Tape', materialId: 'MAT006', quantity: 6.5, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Thread', materialId: 'MAT008', quantity: 0.4, groupChain: ['Components', 'Raw Materials'] },
    ],
    wastageAmount: 45,
    wastagePercent: 2,
    labourCost: 180,
    transportCost: 40,
    otherCost: 85,
    totalCost: 2750,
    groupChain: {
      MAT002: 'Foam',
      MAT005: 'Fabric',
      MAT006: 'Components',
      MAT008: 'Components',
    },
  },
  {
    id: 'PROD003',
    name: 'Premium Orthopedic 6x6',
    inventory: 85,
    maxProduce: 30,
    originalMaxProduce: 30,
    productionCostTotal: 4200,
    productionCostBreakdown: {
      MAT003: 3360, // Foam 50 Density
      MAT004: 760,  // Quilted Fabric
      MAT006: 107,  // Border Tape
      MAT010: 477,  // Spring Units
    },
    stockNeeded: {
      MAT003: 12,  // 12 kg high-density foam
      MAT004: 8,   // 8 meters fabric
      MAT006: 8,   // 8 meters border tape
      MAT010: 9,   // 9 spring units
    },
    createdAt: '2024-01-01T00:00:00Z',
    materials: [
      { materialName: 'Foam 50 Density', materialId: 'MAT003', quantity: 12, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Quilted Fabric', materialId: 'MAT004', quantity: 8, groupChain: ['Fabric', 'Raw Materials'] },
      { materialName: 'Border Tape', materialId: 'MAT006', quantity: 8, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Spring Units', materialId: 'MAT010', quantity: 9, groupChain: ['Components', 'Raw Materials'] },
    ],
    wastageAmount: 80,
    wastagePercent: 2,
    labourCost: 250,
    transportCost: 60,
    otherCost: 120,
    totalCost: 4710,
    groupChain: {
      MAT003: 'Foam',
      MAT004: 'Fabric',
      MAT006: 'Components',
      MAT010: 'Components',
    },
  },
  {
    id: 'PROD004',
    name: 'Hotel Collection 6x4',
    inventory: 200,
    maxProduce: 60,
    originalMaxProduce: 60,
    productionCostTotal: 1950,
    productionCostBreakdown: {
      MAT001: 1440, // Foam 32 Density
      MAT005: 532,  // Knitted Fabric
      MAT006: 70,   // Border Tape
      MAT008: 84,   // Thread
    },
    stockNeeded: {
      MAT001: 8,   // 8 kg foam
      MAT005: 5,   // 5 meters fabric
      MAT006: 5.5, // 5.5 meters border tape
      MAT008: 0.3, // 0.3 kg thread
    },
    createdAt: '2024-01-01T00:00:00Z',
    materials: [
      { materialName: 'Foam 32 Density', materialId: 'MAT001', quantity: 8, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Knitted Fabric', materialId: 'MAT005', quantity: 5, groupChain: ['Fabric', 'Raw Materials'] },
      { materialName: 'Border Tape', materialId: 'MAT006', quantity: 5.5, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Thread', materialId: 'MAT008', quantity: 0.3, groupChain: ['Components', 'Raw Materials'] },
    ],
    wastageAmount: 38,
    wastagePercent: 2,
    labourCost: 150,
    transportCost: 35,
    otherCost: 75,
    totalCost: 2248,
    groupChain: {
      MAT001: 'Foam',
      MAT005: 'Fabric',
      MAT006: 'Components',
      MAT008: 'Components',
    },
  },
  {
    id: 'PROD005',
    name: 'Luxury Comfort 5x6',
    inventory: 95,
    maxProduce: 35,
    originalMaxProduce: 35,
    productionCostTotal: 3100,
    productionCostBreakdown: {
      MAT002: 1760, // Foam 40 Density
      MAT004: 760,  // Quilted Fabric
      MAT006: 96,   // Border Tape
      MAT008: 140,  // Thread
      MAT009: 177,  // Adhesive
    },
    stockNeeded: {
      MAT002: 8,   // 8 kg foam
      MAT004: 8,   // 8 meters fabric
      MAT006: 7.5, // 7.5 meters border tape
      MAT008: 0.5, // 0.5 kg thread
      MAT009: 1,   // 1 kg adhesive
    },
    createdAt: '2024-01-01T00:00:00Z',
    materials: [
      { materialName: 'Foam 40 Density', materialId: 'MAT002', quantity: 8, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Quilted Fabric', materialId: 'MAT004', quantity: 8, groupChain: ['Fabric', 'Raw Materials'] },
      { materialName: 'Border Tape', materialId: 'MAT006', quantity: 7.5, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Thread', materialId: 'MAT008', quantity: 0.5, groupChain: ['Components', 'Raw Materials'] },
      { materialName: 'Adhesive', materialId: 'MAT009', quantity: 1, groupChain: ['Components', 'Raw Materials'] },
    ],
    wastageAmount: 60,
    wastagePercent: 2,
    labourCost: 220,
    transportCost: 55,
    otherCost: 110,
    totalCost: 3545,
    groupChain: {
      MAT002: 'Foam',
      MAT004: 'Fabric',
      MAT006: 'Components',
      MAT008: 'Components',
      MAT009: 'Components',
    },
  },
];
