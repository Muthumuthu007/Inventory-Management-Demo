# Mock Services Documentation

This directory contains the mock service layer for the Mattress ERP Demo application.

## Architecture Overview

The mock service architecture consists of three main components:

1. **mockData/** - Base mock data files (suppliers, materials, products, etc.)
2. **storageService.ts** - localStorage abstraction layer
3. **mockApi.ts** - Main API service with data merging logic

## Data Flow

```
┌─────────────────┐
│   Components    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    mockApi      │  ◄── Main API Interface
└────────┬────────┘
         │
    ┌────┴─────┐
    ▼          ▼
┌─────────┐  ┌──────────────┐
│mockData │  │storageService│
└─────────┘  └──────┬───────┘
                    ▼
             ┌──────────────┐
             │ localStorage │
             └──────────────┘
```

## mockApi.ts - Core Service

### Data Merging Strategy

The `mockApi` service implements a **localStorage-first merging strategy**:

1. Load base data from `mockData/` files
2. Check `localStorage` for user modifications via `storageService`
3. Merge using a `Map` structure where localStorage takes precedence
4. Return merged data array

**Example:**
```typescript
// Base data has: { id: 'MAT001', quantity: 1000 }
// localStorage has: { id: 'MAT001', quantity: 1500 }
// Merged result: { id: 'MAT001', quantity: 1500 }
```

### Async Delays

All methods simulate realistic network delays (50-200ms) using `setTimeout`:

```typescript
async getInventory(): Promise<RawMaterial[]> {
  await simulateDelay(); // 50-200ms random delay
  return this.getMergedInventory();
}
```

### Unique ID Generation

New records receive unique IDs using timestamp + random string:

```typescript
generateId('GRN'); // Returns: 'GRN_1704081600000_abc123'
```

## Available Methods

### Inventory Operations
- `getInventory()` - Get all raw materials
- `getMaterial(id)` - Get single material
- `updateStock(id, quantityChange)` - Update material quantity
- `addMaterial(material)` - Add new material
- `updateMaterial(id, updates)` - Update material properties
- `removeMaterial(id)` - Remove material

### Product Operations
- `getProducts()` - Get all products
- `getProduct(id)` - Get single product
- `addProduct(product)` - Add new product
- `updateProduct(id, updates)` - Update product
- `removeProduct(id)` - Remove product

### Supplier Operations
- `getSuppliers()` - Get all suppliers
- `getSupplier(id)` - Get single supplier
- `addSupplier(supplier)` - Add new supplier
- `updateSupplier(id, updates)` - Update supplier
- `removeSupplier(id)` - Remove supplier

### GRN Operations

- `getGRNs(startDate?, endDate?)` - Get GRN records with optional date filtering
- `createGRN(grn)` - Create new GRN (auto-updates inventory)
- `updateGRN(id, updates)` - Update GRN
- `removeGRN(id)` - Remove GRN

### Production Operations
- `getProduction(startDate?, endDate?)` - Get production records with optional date filtering
- `createProduction(production)` - Create new production record
- `updateProduction(id, updates)` - Update production record
- `removeProduction(id)` - Remove production record

### Dispatch Operations
- `getDispatches(startDate?, endDate?)` - Get dispatch records with optional date filtering
- `createDispatch(dispatch)` - Create new dispatch
- `updateDispatch(id, updates)` - Update dispatch
- `removeDispatch(id)` - Remove dispatch

### Costing Operations
- `getCostings()` - Get all costing records
- `createCosting(costing)` - Create new costing
- `updateCosting(id, updates)` - Update costing
- `deleteCosting(id)` - Delete costing

### WIP Operations
- `getWIP()` - Get all WIP items
- `updateWIP(productId, updates)` - Update WIP item
- `addWIP(wipItem)` - Add WIP item
- `removeWIP(productId)` - Remove WIP item

### Stock Operations
- `getOpeningStock(date)` - Get opening stock for date
- `saveOpeningStock(date, data)` - Save opening stock
- `getClosingStock(date)` - Get closing stock for date
- `saveClosingStock(date, data)` - Save closing stock

### Utility Operations
- `resetDemoData()` - Clear all localStorage data
- `isInitialized()` - Check if demo is initialized
- `markInitialized()` - Mark demo as initialized
- `generateId(prefix?)` - Generate unique ID

## Usage Examples

### Basic Usage

```typescript
import { mockApi } from '@/services/mockApi';

// Get inventory
const inventory = await mockApi.getInventory();

// Update stock
await mockApi.updateStock('MAT001', 100); // Add 100 units

// Create GRN
await mockApi.createGRN({
  grnNumber: 'GRN001',
  date: '2024-01-15',
  supplierId: 'SUP001',
  supplierName: 'ABC Foam',
  materialId: 'MAT001',
  materialName: 'Foam 32 Density',
  quantity: 1000,
  unit: 'kg',
  rate: 180,
  gst: 18,
  totalAmount: 212400,
  createdBy: 'admin',
});
```

### Data Merging Example

```typescript
// Component retrieves merged data automatically
const products = await mockApi.getProducts();
// Returns: base data + localStorage modifications

// Modify a product
await mockApi.updateProduct('PROD001', { inventory: 200 });
// Saves to localStorage

// Next fetch returns updated data
const updated = await mockApi.getProducts();
// Returns: base data with PROD001 inventory = 200
```

## Requirements Fulfilled

This implementation satisfies the following requirements from the design document:

- **Requirement 13.3**: Data merging function (localStorage overrides mockData) ✅
- **Requirement 13.5**: Realistic async delays (50-200ms) ✅
- **Requirement 13.6**: Unique ID generation using timestamp ✅
- **Requirement 13.10**: Generate unique IDs for new records ✅

## Testing

Run tests with:
```bash
npm test -- src/services/__tests__/mockApi.test.ts
```

Tests verify:
- Data merging logic
- localStorage precedence
- Async delay behavior
- Unique ID generation
- CRUD operations for all entities
