/**
 * Mock Production Data
 * 
 * Provides realistic historical production records for the demo application.
 * Production records track material consumption and finished goods.
 */

import type { ProductionRecord } from '@/types/mockData';
import { generateId, getDateRange, randomInt, randomChoice } from './utils';

/**
 * Generate historical production records for a specified number of days
 */
function generateHistoricalProduction(days: number): ProductionRecord[] {
  const productions: ProductionRecord[] = [];
  const dates = getDateRange(days);
  
  // Product information with production costs
  const products = [
    { id: 'PROD001', name: 'Comfort Plus 6x6', costPerUnit: 2850, materials: [
      { materialId: 'MAT001', materialName: 'Foam 32 Density', quantity: 12, unit: 'kg', cost: 180 },
      { materialId: 'MAT004', materialName: 'Quilted Fabric', quantity: 8, unit: 'meters', cost: 85 },
      { materialId: 'MAT006', materialName: 'Border Tape', quantity: 8, unit: 'meters', cost: 12 },
      { materialId: 'MAT008', materialName: 'Thread', quantity: 0.5, unit: 'kg', cost: 250 },
    ]},
    { id: 'PROD002', name: 'Royal Sleep 6x5', costPerUnit: 2400, materials: [
      { materialId: 'MAT002', materialName: 'Foam 40 Density', quantity: 8, unit: 'kg', cost: 220 },
      { materialId: 'MAT005', materialName: 'Knitted Fabric', quantity: 6, unit: 'meters', cost: 95 },
      { materialId: 'MAT006', materialName: 'Border Tape', quantity: 6.5, unit: 'meters', cost: 12 },
      { materialId: 'MAT008', materialName: 'Thread', quantity: 0.4, unit: 'kg', cost: 250 },
    ]},
    { id: 'PROD003', name: 'Premium Orthopedic 6x6', costPerUnit: 4200, materials: [
      { materialId: 'MAT003', materialName: 'Foam 50 Density', quantity: 12, unit: 'kg', cost: 280 },
      { materialId: 'MAT004', materialName: 'Quilted Fabric', quantity: 8, unit: 'meters', cost: 85 },
      { materialId: 'MAT006', materialName: 'Border Tape', quantity: 8, unit: 'meters', cost: 12 },
      { materialId: 'MAT010', materialName: 'Spring Units', quantity: 9, unit: 'pieces', cost: 45 },
    ]},
    { id: 'PROD004', name: 'Hotel Collection 6x4', costPerUnit: 1950, materials: [
      { materialId: 'MAT001', materialName: 'Foam 32 Density', quantity: 8, unit: 'kg', cost: 180 },
      { materialId: 'MAT005', materialName: 'Knitted Fabric', quantity: 5, unit: 'meters', cost: 95 },
      { materialId: 'MAT006', materialName: 'Border Tape', quantity: 5.5, unit: 'meters', cost: 12 },
      { materialId: 'MAT008', materialName: 'Thread', quantity: 0.3, unit: 'kg', cost: 250 },
    ]},
    { id: 'PROD005', name: 'Luxury Comfort 5x6', costPerUnit: 3100, materials: [
      { materialId: 'MAT002', materialName: 'Foam 40 Density', quantity: 8, unit: 'kg', cost: 220 },
      { materialId: 'MAT004', materialName: 'Quilted Fabric', quantity: 8, unit: 'meters', cost: 85 },
      { materialId: 'MAT006', materialName: 'Border Tape', quantity: 7.5, unit: 'meters', cost: 12 },
      { materialId: 'MAT008', materialName: 'Thread', quantity: 0.5, unit: 'kg', cost: 250 },
      { materialId: 'MAT009', materialName: 'Adhesive', quantity: 1, unit: 'kg', cost: 150 },
    ]},
  ];
  
  dates.forEach((date) => {
    // Generate 2-4 production entries per day
    const productionsPerDay = randomInt(2, 4);
    
    for (let i = 0; i < productionsPerDay; i++) {
      const product = randomChoice(products);
      
      // Production quantity varies by product popularity
      let quantity: number;
      if (product.id === 'PROD004') { // Hotel Collection is most popular
        quantity = randomInt(50, 120);
      } else if (product.id === 'PROD003') { // Premium is less frequent
        quantity = randomInt(10, 40);
      } else {
        quantity = randomInt(30, 80);
      }
      
      const totalCost = product.costPerUnit * quantity;
      
      // Build material consumption records
      const materialConsumption = product.materials.map(mat => ({
        materialId: mat.materialId,
        materialName: mat.materialName,
        quantityConsumed: mat.quantity * quantity,
        unit: mat.unit,
        costPerUnit: mat.cost,
        totalCost: mat.quantity * quantity * mat.cost,
      }));
      
      const timestamp = new Date(date);
      timestamp.setHours(randomInt(8, 17), randomInt(0, 59), 0);
      
      productions.push({
        id: generateId('PROD'),
        productId: product.id,
        productName: product.name,
        quantityProduced: quantity,
        productionCostPerUnit: product.costPerUnit,
        totalProductionCost: totalCost,
        status: 'Completed',
        createdBy: randomChoice(['admin', 'manager']),
        createdAt: timestamp.toISOString(),
        materialConsumption,
      });
    }
  });
  
  return productions;
}

/**
 * Mock production records - 30+ days of historical data
 * Includes realistic production quantities and material consumption
 */
export const mockProduction: ProductionRecord[] = generateHistoricalProduction(35);
