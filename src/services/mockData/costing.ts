/**
 * Mock Costing Data
 * 
 * Provides realistic costing records for the demo application.
 * Includes dimension-based material calculations and cost breakdowns.
 */

import type { CostingRecord, MaterialCalculationRule } from '@/types/mockData';

/**
 * Material calculation rules for dimension-based costing
 * 
 * To be implemented in future tasks with formulas for:
 * - Foam (based on volume)
 * - Fabric (based on surface area)
 * - Border tape (based on perimeter)
 * - Zipper (based on length)
 * - Thread (based on perimeter)
 * - Adhesive (based on surface area)
 * - Spring units (based on area coverage)
 */
export const materialCalculationRules: MaterialCalculationRule[] = [];

/**
 * Mock costing records
 * 
 * To be implemented in future tasks with sample costing calculations.
 * Will demonstrate the auto-calculation feature with various product dimensions.
 */
export const mockCostings: CostingRecord[] = [];
