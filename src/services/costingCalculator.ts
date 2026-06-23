/**
 * Costing Calculator Service
 * 
 * This service provides dimension-based material quantity calculations
 * for mattress costing. It includes predefined formulas for common material
 * types and supports fuzzy matching to find the appropriate calculation rule
 * for any material name.
 * 
 * Material Calculation Rules:
 * - Foam: Volume-based calculation (l * w * h) / 1000 → kg
 * - Fabric: Surface area calculation (top/bottom + sides) → sq ft
 * - Border Tape: Perimeter calculation (l + w) * 2 → ft
 * - Zipper: Longest dimension → ft
 * - Thread: Perimeter with 20% extra for stitching → meters
 * - Adhesive: Area-based calculation (l * w) / 10 → kg
 * - Spring Unit: Grid-based calculation → units
 */

import { RawMaterial, CostingMaterial, MaterialCalculationRule } from '../types/mockData';

// ============================================================================
// Material Calculation Rules
// ============================================================================

/**
 * Predefined calculation rules for common mattress materials
 * Each rule contains:
 * - materialType: Keyword to match against material names
 * - formula: Function to calculate quantity from dimensions
 * - unit: Expected unit of measurement for the result
 * - description: Human-readable description of the calculation
 */
const MATERIAL_CALCULATION_RULES: MaterialCalculationRule[] = [
  {
    materialType: 'foam',
    formula: (length: number, width: number, height: number): number => {
      // Volume-based calculation: (l * w * h) / 1000
      // Converts cubic inches to kilograms (approximate)
      return (length * width * height) / 1000;
    },
    unit: 'kg',
    description: 'Volume-based calculation: (length × width × height) / 1000',
  },
  {
    materialType: 'fabric',
    formula: (length: number, width: number, height: number): number => {
      // Surface area: top + bottom + all sides
      // Top/bottom: l * w * 2
      // Sides: perimeter * height = (l + w) * 2 * h
      return (length * width * 2) + ((length + width) * 2 * height);
    },
    unit: 'sq ft',
    description: 'Surface area: (length × width × 2) + ((length + width) × 2 × height)',
  },
  {
    materialType: 'border tape',
    formula: (length: number, width: number, _height: number): number => {
      // Perimeter calculation for border tape
      return (length + width) * 2;
    },
    unit: 'ft',
    description: 'Perimeter calculation: (length + width) × 2',
  },
  {
    materialType: 'zipper',
    formula: (length: number, width: number, _height: number): number => {
      // Longest dimension for zipper
      return Math.max(length, width);
    },
    unit: 'ft',
    description: 'Longest dimension: max(length, width)',
  },
  {
    materialType: 'thread',
    formula: (length: number, width: number, _height: number): number => {
      // Perimeter with 20% extra for stitching
      return ((length + width) * 2) * 1.2;
    },
    unit: 'meters',
    description: 'Perimeter with 20% extra: (length + width) × 2 × 1.2',
  },
  {
    materialType: 'adhesive',
    formula: (length: number, width: number, _height: number): number => {
      // Area-based calculation for adhesive/glue
      return (length * width) / 10;
    },
    unit: 'kg',
    description: 'Area-based calculation: (length × width) / 10',
  },
  {
    materialType: 'spring unit',
    formula: (length: number, width: number, _height: number): number => {
      // Grid-based calculation for spring units
      // Approximately one spring unit per 4 square units of area
      return Math.ceil((length * width) / 4);
    },
    unit: 'units',
    description: 'Grid-based calculation: ceil((length × width) / 4)',
  },
];

// ============================================================================
// CostingCalculator Class
// ============================================================================

/**
 * CostingCalculator provides methods for calculating material quantities
 * based on product dimensions and computing total costs
 */
class CostingCalculator {
  private rules: MaterialCalculationRule[];

  constructor() {
    this.rules = MATERIAL_CALCULATION_RULES;
  }

  // ============================================================================
  // Public Methods
  // ============================================================================

  /**
   * Calculate material quantities based on product dimensions
   * 
   * @param length - Product length
   * @param width - Product width
   * @param height - Product height
   * @param materials - Array of raw materials to calculate quantities for
   * @returns Array of CostingMaterial with calculated quantities and costs
   */
  calculateMaterialQuantities(
    length: number,
    width: number,
    height: number,
    materials: RawMaterial[]
  ): CostingMaterial[] {
    return materials.map(material => {
      const rule = this.findCalculationRule(material.name);
      
      let calculatedQuantity: number;
      let unit: string;

      if (rule) {
        // Apply the formula for matching material type
        calculatedQuantity = rule.formula(length, width, height);
        unit = rule.unit;
      } else {
        // Default calculation: simple area-based
        calculatedQuantity = length * width;
        unit = material.unit;
      }

      // Round to 2 decimal places
      calculatedQuantity = Math.round(calculatedQuantity * 100) / 100;

      // Calculate costs
      const unitCost = material.total_cost || material.cost;
      const totalCost = Math.round(calculatedQuantity * unitCost * 100) / 100;

      return {
        materialId: material.id,
        materialName: material.name,
        calculatedQuantity,
        unit,
        unitCost,
        totalCost,
      };
    });
  }

  /**
   * Find a calculation rule that matches the material name using fuzzy matching
   * 
   * Matching strategy:
   * 1. Check if material name contains the rule's materialType (case-insensitive)
   * 2. Check for common variations and synonyms
   * 
   * @param materialName - Name of the material to find a rule for
   * @returns MaterialCalculationRule if found, null otherwise
   */
  findCalculationRule(materialName: string): MaterialCalculationRule | null {
    const normalizedName = materialName.toLowerCase().trim();

    // Direct match - check if material name contains the rule type
    for (const rule of this.rules) {
      const normalizedType = rule.materialType.toLowerCase();
      
      if (normalizedName.includes(normalizedType)) {
        return rule;
      }
    }

    // Check for common synonyms and variations
    const synonyms: Record<string, string> = {
      // Foam variations
      'pu foam': 'foam',
      'memory foam': 'foam',
      'hr foam': 'foam',
      'latex': 'foam',
      'cushion': 'foam',
      'padding': 'foam',
      
      // Fabric variations
      'cloth': 'fabric',
      'textile': 'fabric',
      'cover': 'fabric',
      'quilting': 'fabric',
      'mattress ticking': 'fabric',
      'damask': 'fabric',
      
      // Border tape variations
      'binding tape': 'border tape',
      'edge tape': 'border tape',
      'border': 'border tape',
      'binding': 'border tape',
      
      // Zipper variations
      'zip': 'zipper',
      
      // Thread variations
      'yarn': 'thread',
      'string': 'thread',
      'sewing': 'thread',
      
      // Adhesive variations
      'glue': 'adhesive',
      'bonding': 'adhesive',
      'cement': 'adhesive',
      
      // Spring variations
      'spring': 'spring unit',
      'coil': 'spring unit',
      'pocket spring': 'spring unit',
      'bonnell': 'spring unit',
    };

    // Check if any synonym matches
    for (const [synonym, ruleType] of Object.entries(synonyms)) {
      if (normalizedName.includes(synonym)) {
        const matchingRule = this.rules.find(
          r => r.materialType.toLowerCase() === ruleType
        );
        if (matchingRule) {
          return matchingRule;
        }
      }
    }

    return null;
  }

  /**
   * Calculate the total cost from an array of costing materials
   * 
   * @param materials - Array of CostingMaterial with individual costs
   * @returns Total cost rounded to 2 decimal places
   */
  calculateTotalCost(materials: CostingMaterial[]): number {
    const total = materials.reduce((sum, material) => {
      // Use manualQuantity if provided, otherwise use calculatedQuantity
      const quantity = material.manualQuantity ?? material.calculatedQuantity;
      const cost = quantity * material.unitCost;
      return sum + cost;
    }, 0);

    return Math.round(total * 100) / 100;
  }

  /**
   * Get all available calculation rules
   * Useful for displaying available material types in the UI
   * 
   * @returns Array of all MaterialCalculationRule definitions
   */
  getAvailableRules(): MaterialCalculationRule[] {
    return [...this.rules];
  }

  /**
   * Add a custom calculation rule
   * 
   * @param rule - New MaterialCalculationRule to add
   */
  addRule(rule: MaterialCalculationRule): void {
    // Check if rule type already exists
    const existingIndex = this.rules.findIndex(
      r => r.materialType.toLowerCase() === rule.materialType.toLowerCase()
    );

    if (existingIndex !== -1) {
      // Replace existing rule
      this.rules[existingIndex] = rule;
    } else {
      // Add new rule
      this.rules.push(rule);
    }
  }

  /**
   * Calculate material quantity for a single material with custom dimensions
   * 
   * @param length - Product length
   * @param width - Product width
   * @param height - Product height
   * @param materialName - Name of the material to calculate for
   * @returns Object with calculated quantity and unit, or null if no rule found
   */
  calculateSingleMaterial(
    length: number,
    width: number,
    height: number,
    materialName: string
  ): { quantity: number; unit: string } | null {
    const rule = this.findCalculationRule(materialName);

    if (!rule) {
      return null;
    }

    const quantity = Math.round(rule.formula(length, width, height) * 100) / 100;
    
    return {
      quantity,
      unit: rule.unit,
    };
  }
}

// ============================================================================
// Singleton Export
// ============================================================================

/**
 * Singleton instance of CostingCalculator
 * Use this exported instance throughout the application
 */
export const costingCalculator = new CostingCalculator();

// Also export the class for testing purposes
export { CostingCalculator, MATERIAL_CALCULATION_RULES };
