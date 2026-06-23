/**
 * Mock Inventory Data
 * 
 * Provides current inventory levels for materials and products.
 * This is the baseline inventory state that will be modified by user actions.
 */

import type { RawMaterial } from '@/types/mockData';
import { mockMaterials } from './materials';

/**
 * Mock current inventory levels
 * 
 * Uses the materials data as the base inventory.
 * In the real application, this will be updated by GRN, production, and dispatch operations.
 */
export const mockInventory: RawMaterial[] = [...mockMaterials];
