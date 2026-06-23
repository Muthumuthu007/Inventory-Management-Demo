/**
 * Mock GRN (Goods Receipt Note) Data
 * 
 * Provides realistic historical GRN records for the demo application.
 * GRNs record material receipts from suppliers over time.
 */

import type { GRNRecord } from '@/types/mockData';
import { generateId, getDateRange, randomInt, randomChoice } from './utils';

/**
 * Generate historical GRN records for a specified number of days
 */
function generateHistoricalGRNs(days: number): GRNRecord[] {
  const grns: GRNRecord[] = [];
  const dates = getDateRange(days);
  
  // Supplier and material associations
  const suppliers = [
    { id: 'SUP001', name: 'ABC Foam Industries', materials: ['MAT001', 'MAT002', 'MAT003', 'MAT011'] },
    { id: 'SUP002', name: 'South India Fabrics', materials: ['MAT004', 'MAT005', 'MAT012'] },
    { id: 'SUP003', name: 'Premium Sleep Components', materials: ['MAT010'] },
    { id: 'SUP004', name: 'Elite Mattress Supplies', materials: ['MAT006', 'MAT007'] },
    { id: 'SUP005', name: 'Comfort Materials Pvt Ltd', materials: ['MAT008', 'MAT009'] },
  ];
  
  const materialInfo: Record<string, { name: string; unit: string; baseRate: number; gst: number }> = {
    MAT001: { name: 'Foam 32 Density', unit: 'kg', baseRate: 180, gst: 18 },
    MAT002: { name: 'Foam 40 Density', unit: 'kg', baseRate: 220, gst: 18 },
    MAT003: { name: 'Foam 50 Density', unit: 'kg', baseRate: 280, gst: 18 },
    MAT004: { name: 'Quilted Fabric', unit: 'meters', baseRate: 85, gst: 12 },
    MAT005: { name: 'Knitted Fabric', unit: 'meters', baseRate: 95, gst: 12 },
    MAT006: { name: 'Border Tape', unit: 'meters', baseRate: 12, gst: 12 },
    MAT007: { name: 'Zipper', unit: 'pieces', baseRate: 8, gst: 12 },
    MAT008: { name: 'Thread', unit: 'kg', baseRate: 250, gst: 12 },
    MAT009: { name: 'Adhesive', unit: 'kg', baseRate: 150, gst: 18 },
    MAT010: { name: 'Spring Units', unit: 'pieces', baseRate: 45, gst: 18 },
    MAT011: { name: 'PU Foam Sheet', unit: 'sheets', baseRate: 120, gst: 18 },
    MAT012: { name: 'Mattress Cover', unit: 'pieces', baseRate: 180, gst: 12 },
  };
  
  let grnCounter = 1;
  
  dates.forEach((date, index) => {
    // Generate 1-3 GRNs per day
    const grnsPerDay = randomInt(1, 3);
    
    for (let i = 0; i < grnsPerDay; i++) {
      const supplier = randomChoice(suppliers);
      const materialId = randomChoice(supplier.materials);
      const material = materialInfo[materialId];
      
      // Vary quantity based on material type
      let quantity: number;
      if (material.unit === 'kg') {
        quantity = randomInt(500, 2000);
      } else if (material.unit === 'meters') {
        quantity = randomInt(1000, 3000);
      } else { // pieces or sheets
        quantity = randomInt(300, 1000);
      }
      
      // Small price variation (+/- 5%)
      const rateVariation = 1 + (Math.random() * 0.1 - 0.05);
      const rate = Math.round(material.baseRate * rateVariation * 100) / 100;
      
      const baseAmount = quantity * rate;
      const gstAmount = (baseAmount * material.gst) / 100;
      const totalAmount = baseAmount + gstAmount;
      
      const timestamp = new Date(date);
      timestamp.setHours(randomInt(8, 17), randomInt(0, 59), 0);
      
      grns.push({
        id: generateId('GRN'),
        grnNumber: `GRN${String(grnCounter).padStart(4, '0')}`,
        date,
        supplierId: supplier.id,
        supplierName: supplier.name,
        materialId,
        materialName: material.name,
        quantity,
        unit: material.unit,
        rate,
        gst: material.gst,
        totalAmount: Math.round(totalAmount * 100) / 100,
        createdBy: randomChoice(['admin', 'store', 'manager']),
        createdAt: timestamp.toISOString(),
        invoiceNumber: `INV-${supplier.id}-${String(grnCounter).padStart(4, '0')}`,
        remarks: i === 0 && index % 7 === 0 ? 'Bulk purchase for weekly production' : undefined,
      });
      
      grnCounter++;
    }
  });
  
  return grns;
}

/**
 * Mock GRN records - 30+ days of historical data
 * Includes realistic receipt dates, quantities, suppliers, and pricing
 */
export const mockGRNs: GRNRecord[] = generateHistoricalGRNs(35);
