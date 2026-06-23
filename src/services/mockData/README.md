# Mock Data Directory

This directory contains all mock data files for the Mattress ERP Demo Mode application.

## Purpose

The mock data layer replaces all backend API dependencies, allowing the demo application to run entirely in the browser without external services. This enables sales demonstrations and testing without requiring a backend infrastructure.

## Directory Structure

```
mockData/
├── index.ts          # Centralized exports and utility functions
├── suppliers.ts      # Supplier records
├── materials.ts      # Raw material inventory
├── products.ts       # Product definitions with BOM
├── grns.ts          # Goods Receipt Note records
├── production.ts    # Production history and WIP tracking
├── dispatch.ts      # Dispatch records
├── costing.ts       # Costing records and calculation rules
├── inventory.ts     # Current inventory levels
├── users.ts         # Demo user accounts
└── README.md        # This file
```

## Data Files

### suppliers.ts
Contains supplier information including:
- Company names (ABC Foam Industries, South India Fabrics, etc.)
- Contact details
- GST information

### materials.ts
Raw material definitions including:
- Foam (32/40/50 Density)
- Fabrics (Quilted, Knitted)
- Components (Border Tape, Zipper, Thread, Adhesive, Spring Units)
- Inventory levels and pricing

### products.ts
Mattress product definitions including:
- Product names and specifications
- Bill of materials
- Production costing
- Current inventory levels

### grns.ts
Historical Goods Receipt Note records spanning 30+ days showing:
- Material receipts from suppliers
- Quantities and pricing
- Date tracking

### production.ts
Production history including:
- Products manufactured
- WIP (Work-in-Progress) tracking
- Finished goods movements
- Material consumption

### dispatch.ts
Dispatch records for finished goods including:
- Customer shipments
- Quantities dispatched
- Vehicle and destination information

### costing.ts
Costing calculations including:
- Dimension-based material calculations
- Cost breakdowns
- Calculation formulas for different material types

### inventory.ts
Current inventory state including:
- Raw material stock levels
- WIP inventory
- Finished goods inventory

### users.ts
Demo user accounts with credentials:
- admin / demo123 (full access)
- manager / demo123 (production & inventory)
- store / demo123 (inventory & GRN)

## Usage

Import mock data from the centralized index file:

```typescript
import { 
  mockSuppliers, 
  mockMaterials, 
  mockProducts,
  generateId,
  simulateDelay
} from '@/services/mockData';
```

## Type Definitions

All type definitions for mock data are located in:
```
src/types/mockData.ts
```

This includes interfaces for:
- Supplier, RawMaterial, Product
- GRNRecord, ProductionRecord, DispatchRecord
- CostingRecord, WIPItem, StockData
- DemoUser, LoginResponse
- Report structures and more

## Data Merging Strategy

The mock service layer merges base data from these files with user modifications stored in localStorage:

1. Base data is loaded from mock data files
2. localStorage is checked for user modifications
3. User modifications override base data
4. New records are appended
5. Deleted records are filtered out

This allows user actions to persist across browser sessions while maintaining a clean separation between base demo data and user-generated data.

## Future Implementation

Individual data files currently contain empty arrays and will be populated in subsequent tasks with:
- Realistic data values
- Historical records (30+ days)
- Proper relationships between entities
- Calculation formulas and business logic

## Related Files

- `/src/services/mockApi.ts` - Mock API service layer
- `/src/services/storageService.ts` - localStorage abstraction
- `/src/types/mockData.ts` - Type definitions
