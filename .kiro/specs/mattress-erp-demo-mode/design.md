# Design Document: Mattress ERP Demo Mode

## Overview

This design transforms the existing Mattress ERP React application into a fully functional demo application by replacing all backend API dependencies with a mock service layer while preserving the existing UI, workflows, and functionality. The demo application will run entirely in the browser without requiring any external backend services.

### Key Design Principles

1. **UI Preservation**: No changes to existing component layouts, styles, or user workflows
2. **API Interface Compatibility**: Mock services will match the existing API response structures exactly
3. **Local Persistence**: All user actions persist in localStorage across browser sessions
4. **Realistic Data**: Pre-populated mock data spanning 30+ days of realistic factory operations
5. **Clean Architecture**: Centralized mock service layer with clear separation of concerns

### Design Goals

- Enable sales demonstrations without backend infrastructure
- Provide realistic, convincing data for mattress manufacturing prospects
- Support all existing features including production, inventory, GRN, reports, and dispatch
- Maintain data consistency across all operations
- Allow easy reset for multiple demonstrations

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Presentation Layer"
        Pages[Pages Components]
        Components[UI Components]
        Contexts[React Contexts]
    end
    
    subgraph "Service Layer"
        MockAPI[Mock API Service]
        Storage[Storage Service]
        Auth[Auth Service]
    end
    
    subgraph "Data Layer"
        MockData[Mock Data Files]
        LocalStorage[(localStorage)]
    end
    
    Pages --> Contexts
    Pages --> Components
    Contexts --> MockAPI
    Components --> MockAPI
    MockAPI --> Storage
    MockAPI --> MockData
    Storage --> LocalStorage
    Auth --> Storage
    Auth --> MockAPI
```

### Component Hierarchy and Data Flow

```mermaid
graph LR
    subgraph "Existing Contexts (Preserved)"
        AC[AuthContext]
        PC[ProductContext]
        PmC[PermissionContext]
        TC[ThemeContext]
    end
    
    subgraph "Mock Services (New)"
        MA[mockApi.ts]
        SS[storageService.ts]
        MD[mockData/]
    end
    
    AC --> MA
    PC --> MA
    PmC --> MA
    MA --> SS
    MA --> MD
    SS --> LS[(localStorage)]
    
    subgraph "Page Components (Modified)"
        Login[Login]
        Dashboard[Dashboard]
        Production[Production]
        Inventory[Inventory]
        GRN[GRN]
        Reports[Reports]
    end
    
    Login --> AC
    Dashboard --> PC
    Production --> PC
    Inventory --> PC
    GRN --> PC
    Reports --> MA
```

### Layer Responsibilities

**Presentation Layer**:
- Render UI components (no changes to existing components)
- Handle user interactions
- Display data from contexts
- Existing: AuthContext, ProductContext, PermissionContext, ThemeContext

**Service Layer** (New):
- `mockApi.ts`: Central mock API service matching original API interface
- `storageService.ts`: Abstraction layer for localStorage operations
- `authService.ts`: Modified to use mock authentication
- Simulate async behavior with realistic delays (50-200ms)

**Data Layer**:
- `mockData/`: Static mock data files for initial state
- `localStorage`: Runtime persistence of user modifications


## Components and Interfaces

### Mock Service Architecture

#### Directory Structure

```
src/
├── services/
│   ├── mockData/
│   │   ├── suppliers.ts         # 5 supplier records
│   │   ├── materials.ts         # 10+ raw material types
│   │   ├── products.ts          # 5 product records
│   │   ├── grns.ts              # 30+ days of GRN history
│   │   ├── production.ts        # 30+ days of production history
│   │   ├── dispatch.ts          # 30+ days of dispatch history
│   │   ├── inventory.ts         # Current inventory levels
│   │   ├── users.ts             # Demo user accounts
│   │   └── index.ts             # Centralized exports
│   ├── mockApi.ts               # Mock API service
│   ├── storageService.ts        # localStorage abstraction
│   └── authService.ts           # Modified auth service
├── utils/
│   ├── api.ts                   # Modified to use mockApi
│   ├── inventoryApi.ts          # Modified to use mockApi
│   ├── productionApi.ts         # Modified to use mockApi
│   ├── grnApi.ts                # Modified to use mockApi
│   └── castingApi.ts            # Modified to use mockApi
```

#### Mock API Service Interface

The `mockApi.ts` service will provide methods matching the existing API client interface:

```typescript
interface MockApiService {
  // Authentication
  login(username: string, password: string): Promise<LoginResponse>;
  logout(): Promise<void>;
  
  // Inventory Operations
  getInventory(): Promise<RawMaterial[]>;
  updateStock(materialId: string, quantity: number): Promise<void>;
  addMaterial(material: RawMaterial): Promise<void>;
  
  // Production Operations
  createProduction(productId: string, quantity: number): Promise<ProductionResponse>;
  getProductionHistory(startDate?: string, endDate?: string): Promise<Production[]>;
  undoProduction(productionId: string): Promise<void>;
  
  // GRN Operations
  createGRN(grn: GRNRecord): Promise<void>;
  getGRNHistory(startDate?: string, endDate?: string): Promise<GRNRecord[]>;
  
  // Dispatch Operations
  createDispatch(dispatch: DispatchRecord): Promise<void>;
  getDispatchHistory(startDate?: string, endDate?: string): Promise<DispatchRecord[]>;
  
  // Costing Operations
  saveCostingRecord(costing: CostingRecord): Promise<void>;
  getCostingRecords(): Promise<CostingRecord[]>;
  deleteCostingRecord(costingId: string): Promise<void>;
  
  // Report Operations
  getDailyReport(date: string, username: string): Promise<DailyReportData>;
  getWeeklyReport(startDate: string, endDate: string, username: string): Promise<WeeklyReportData>;
  getMonthlyReport(month: string, username: string): Promise<MonthlyReportData>;
  
  // Supplier Operations
  getSuppliers(): Promise<Supplier[]>;
  addSupplier(supplier: Supplier): Promise<void>;
  
  // WIP Operations
  getWIPInventory(): Promise<WIPItem[]>;
  pushToFinishedGoods(productId: string, quantity: number): Promise<void>;
  
  // Opening/Closing Stock
  saveOpeningStock(date: string, data: StockData): Promise<void>;
  getOpeningStock(date: string): Promise<StockData | null>;
  saveClosingStock(date: string, data: StockData): Promise<void>;
  getClosingStock(date: string): Promise<StockData | null>;
  
  // Admin Operations
  resetDemoData(): Promise<void>;
}
```

#### Storage Service Interface

The `storageService.ts` provides type-safe localStorage operations:

```typescript
interface StorageService {
  // Generic operations
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
  
  // Specific domain operations
  getInventory(): RawMaterial[] | null;
  setInventory(inventory: RawMaterial[]): void;
  
  getProduction(): Production[] | null;
  setProduction(production: Production[]): void;
  addProduction(production: Production): void;
  
  getGRNs(): GRNRecord[] | null;
  setGRNs(grns: GRNRecord[]): void;
  addGRN(grn: GRNRecord): void;
  
  getDispatches(): DispatchRecord[] | null;
  setDispatches(dispatches: DispatchRecord[]): void;
  addDispatch(dispatch: DispatchRecord): void;
  
  getCostings(): CostingRecord[] | null;
  setCostings(costings: CostingRecord[]): void;
  addCosting(costing: CostingRecord): void;
  deleteCosting(costingId: string): void;
  
  getWIP(): WIPItem[] | null;
  setWIP(wip: WIPItem[]): void;
  
  getOpeningStock(date: string): StockData | null;
  setOpeningStock(date: string, data: StockData): void;
  
  getClosingStock(date: string): StockData | null;
  setClosingStock(date: string, data: StockData): void;
  
  getAuthToken(): string | null;
  setAuthToken(token: string): void;
  clearAuthToken(): void;
}
```

### Integration with Existing Contexts

#### AuthContext Integration

**Current State**: AuthContext uses `authService.ts` which calls backend APIs.

**Modified Behavior**:
- `authService.login()` will validate against mock users (admin/demo123, manager/demo123, store/demo123)
- Generate mock JWT token with appropriate permissions
- Store session in localStorage via `storageService`
- No API calls, all validation happens client-side

**Permissions Structure**:
```typescript
const DEMO_USERS = {
  admin: {
    username: 'admin',
    password: 'demo123',
    permissions: ['admin', 'dashboard', 'inventory', 'production', 'costing', 'grn', 'reports', 'suppliers', 'users', 'dispatch', 'wip']
  },
  manager: {
    username: 'manager',
    password: 'demo123',
    permissions: ['dashboard', 'inventory', 'production', 'costing', 'reports', 'wip']
  },
  store: {
    username: 'store',
    password: 'demo123',
    permissions: ['inventory', 'grn', 'reports']
  }
};
```

#### ProductContext Integration

**Current State**: ProductContext fetches products from API.

**Modified Behavior**:
- Call `mockApi.getProducts()` instead of API
- mockApi returns data from mockData merged with localStorage
- All product operations (add, update, delete) go through mockApi → storageService


#### PermissionContext Integration

**Current State**: PermissionContext uses permissions from AuthContext.

**Modified Behavior**:
- No changes needed to PermissionContext logic
- Permissions come from mock user definition in authService
- RBAC enforcement happens at:
  - Navigation menu rendering (hide items without permission)
  - Route guards (ProtectedRoute, AdminRoute components)
  - Component-level guards (PermissionGuard component)

### Modified API Utility Files

The existing API utility files will be modified to use `mockApi` instead of `axiosInstance`:

**src/utils/api.ts**:
```typescript
// Before
import { axiosInstance } from './axiosInstance';

// After
import { mockApi } from '../services/mockApi';

export async function makeApiRequest<T = any>(payload: Record<string, any>): Promise<T> {
  // Route to appropriate mockApi method based on operation
  const operation = payload.operation;
  
  switch(operation) {
    case 'LoginUser':
      return mockApi.login(payload.username, payload.password);
    case 'GetDailyReport':
      return mockApi.getDailyReport(payload.report_date, payload.username);
    // ... other operations
  }
}
```

**src/utils/inventoryApi.ts**, **productionApi.ts**, **grnApi.ts**, **castingApi.ts**:
- Replace all `axiosInstance.post()` calls with `mockApi.*()` method calls
- Maintain same function signatures and return types
- Add simulated delays using `setTimeout` for realistic UX

## Data Models

### Mock Data Structures

#### Supplier Data

```typescript
interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  address: string;
  gst: string;
  createdAt: string;
}

// Sample data
const mockSuppliers: Supplier[] = [
  {
    id: 'SUP001',
    name: 'ABC Foam Industries',
    contact: '+91 98765 43210',
    email: 'sales@abcfoam.com',
    address: '123 Industrial Area, Chennai',
    gst: '33AAAAA1234A1Z5',
    createdAt: '2024-01-01T00:00:00Z'
  },
  // ... 4 more suppliers
];
```


#### Raw Material Data

```typescript
interface RawMaterial {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  cost: number;
  available: number;
  minStockLimit: number;
  defectiveQuantity: number;
  gst: number;
  gst_amount: number;
  total_cost: number;
  group_id: string;
  updated_at: string;
  created_at: string;
}

// Sample data covering 10+ material types
const mockMaterials: RawMaterial[] = [
  {
    id: 'MAT001',
    name: 'Foam 32 Density',
    quantity: 5000,
    unit: 'kg',
    cost: 180,
    available: 3500,
    minStockLimit: 1000,
    defectiveQuantity: 50,
    gst: 18,
    gst_amount: 32.4,
    total_cost: 212.4,
    group_id: 'GRP001',
    updated_at: new Date().toISOString(),
    created_at: '2024-01-01T00:00:00Z'
  },
  // Foam 40 Density, Foam 50 Density
  // Quilted Fabric, Knitted Fabric
  // Border Tape, Zipper, Thread
  // Adhesive, Spring Units
  // ... 9 more materials
];
```

#### Product Data

```typescript
interface Product {
  id: string;
  name: string;
  inventory: number;
  maxProduce: number;
  originalMaxProduce: number;
  productionCostTotal: number;
  productionCostBreakdown: { [materialId: string]: number };
  stockNeeded: { [materialId: string]: number };
  createdAt: string;
  materials: ProductMaterial[];
  wastageAmount: number;
  wastagePercent: number;
  labourCost: number;
  transportCost: number;
  otherCost: number;
  totalCost: number;
  groupChain: { [materialId: string]: string };
}

const mockProducts: Product[] = [
  {
    id: 'PROD001',
    name: 'Comfort Plus 6x6',
    inventory: 150,
    // ... other fields
    materials: [
      { materialName: 'Foam 32 Density', quantity: 12, groupChain: ['Foam', 'Raw Materials'] },
      { materialName: 'Quilted Fabric', quantity: 8, groupChain: ['Fabric', 'Raw Materials'] },
      // ...
    ]
  },
  // Royal Sleep 6x5, Premium Orthopedic 6x6, Hotel Collection 6x4, Luxury Comfort 5x6
];
```


#### GRN (Goods Receipt Note) Data

```typescript
interface GRNRecord {
  id: string;
  grnNumber: string;
  date: string;
  supplierId: string;
  supplierName: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  rate: number;
  gst: number;
  totalAmount: number;
  createdBy: string;
  createdAt: string;
}

// Generate 30+ days of GRN history
const mockGRNs: GRNRecord[] = generateHistoricalGRNs(30);
```

#### Production Data

```typescript
interface ProductionRecord {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  productionCostPerUnit: number;
  totalProductionCost: number;
  status: 'In Production' | 'WIP' | 'Finished';
  wipQuantity: number;
  finishedQuantity: number;
  createdBy: string;
  createdAt: string;
  pushedToFinishedAt?: string;
}

// Generate 30+ days of production history
const mockProduction: ProductionRecord[] = generateHistoricalProduction(30);
```

#### Dispatch Data

```typescript
interface DispatchRecord {
  id: string;
  dispatchNumber: string;
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  destination: string;
  vehicleNumber: string;
  driverName: string;
  dispatchedBy: string;
  createdAt: string;
}

// Generate 30+ days of dispatch history
const mockDispatches: DispatchRecord[] = generateHistoricalDispatches(30);
```

#### Costing Data

```typescript
interface CostingRecord {
  id: string;
  productName: string;
  length: number;
  width: number;
  height: number;
  materials: Array<{
    materialId: string;
    materialName: string;
    calculatedQuantity: number;
    manualQuantity?: number;
    unitCost: number;
    totalCost: number;
  }>;
  totalCost: number;
  createdBy: string;
  createdAt: string;
}
```


#### WIP Data

```typescript
interface WIPItem {
  productId: string;
  productName: string;
  wipQuantity: number;
  productionRecordId: string;
  createdAt: string;
}

const mockWIP: WIPItem[] = [
  {
    productId: 'PROD001',
    productName: 'Comfort Plus 6x6',
    wipQuantity: 25,
    productionRecordId: 'PRD001',
    createdAt: new Date().toISOString()
  },
  // ...
];
```

### localStorage Schema

The storage service will use the following keys:

```typescript
const STORAGE_KEYS = {
  // Authentication
  AUTH_TOKEN: 'auth_token',
  AUTH_USERNAME: 'auth_username',
  AUTH_PERMISSIONS: 'auth_permissions',
  
  // Data
  INVENTORY: 'demo_inventory',
  PRODUCTION: 'demo_production',
  GRN: 'demo_grn',
  DISPATCH: 'demo_dispatch',
  COSTING: 'demo_costing',
  SUPPLIERS: 'demo_suppliers',
  WIP: 'demo_wip',
  
  // Stock tracking
  OPENING_STOCK_PREFIX: 'demo_opening_stock_',  // + date
  CLOSING_STOCK_PREFIX: 'demo_closing_stock_',  // + date
  
  // Metadata
  LAST_RESET: 'demo_last_reset',
  DATA_VERSION: 'demo_data_version'
};
```

**Data Merging Strategy**:
1. On app initialization, mockApi loads base data from `mockData/`
2. mockApi checks localStorage for user modifications
3. If localStorage data exists, it takes precedence over base data
4. New records (additions) are appended
5. Modified records (same ID) override base records
6. Deleted records (flagged in localStorage) are filtered out

**Example merge logic**:
```typescript
function getMergedInventory(): RawMaterial[] {
  const baseData = mockDataInventory;
  const storedData = storageService.getInventory();
  
  if (!storedData) return baseData;
  
  const merged = new Map<string, RawMaterial>();
  
  // Add base data
  baseData.forEach(item => merged.set(item.id, item));
  
  // Override with stored data
  storedData.forEach(item => merged.set(item.id, item));
  
  return Array.from(merged.values());
}
```


## Costing Workflow with Auto-Calculation

### Costing Calculator Logic

The costing module will auto-calculate material quantities based on product dimensions using predefined formulas.

#### Dimension-Based Calculation Formulas

```typescript
interface MaterialCalculationRule {
  materialType: string;
  formula: (length: number, width: number, height: number) => number;
  unit: string;
}

const calculationRules: MaterialCalculationRule[] = [
  {
    materialType: 'Foam',
    formula: (l, w, h) => (l * w * h) / 1000, // Convert to cubic meters, then to kg
    unit: 'kg'
  },
  {
    materialType: 'Fabric',
    formula: (l, w, h) => (l * w * 2) + ((l + w) * 2 * h), // Top/bottom + sides
    unit: 'sq ft'
  },
  {
    materialType: 'Border Tape',
    formula: (l, w, h) => (l + w) * 2, // Perimeter
    unit: 'ft'
  },
  {
    materialType: 'Zipper',
    formula: (l, w, h) => Math.max(l, w), // Length of longer side
    unit: 'ft'
  },
  {
    materialType: 'Thread',
    formula: (l, w, h) => ((l + w) * 2) * 1.2, // Perimeter + 20% allowance
    unit: 'meters'
  },
  {
    materialType: 'Adhesive',
    formula: (l, w, h) => (l * w) / 10, // Surface area divided by coverage
    unit: 'kg'
  },
  {
    materialType: 'Spring Unit',
    formula: (l, w, h) => Math.ceil((l * w) / 4), // One spring per 2x2 ft
    unit: 'units'
  }
];
```

#### Auto-Calculation Flow

```mermaid
sequenceDiagram
    participant User
    participant CostingForm
    participant Calculator
    participant MaterialDB
    
    User->>CostingForm: Enter dimensions (L, W, H)
    User->>CostingForm: Select materials
    CostingForm->>Calculator: calculateMaterialQuantities(dimensions, materials)
    
    loop For each material
        Calculator->>MaterialDB: Get material type
        Calculator->>Calculator: Apply formula based on type
        Calculator->>Calculator: Round to 2 decimal places
    end
    
    Calculator-->>CostingForm: Return calculated quantities
    CostingForm->>User: Display calculated quantities (editable)
    User->>CostingForm: Optionally edit quantities manually
    User->>CostingForm: Save costing record
    CostingForm->>mockApi: saveCostingRecord(record)
```


#### Costing Calculation Implementation

```typescript
class CostingCalculator {
  calculateMaterialQuantities(
    length: number,
    width: number,
    height: number,
    selectedMaterials: RawMaterial[]
  ): CostingMaterial[] {
    return selectedMaterials.map(material => {
      const rule = this.findCalculationRule(material.name);
      const calculatedQuantity = rule
        ? rule.formula(length, width, height)
        : 0;
      
      return {
        materialId: material.id,
        materialName: material.name,
        calculatedQuantity: Math.round(calculatedQuantity * 100) / 100,
        manualQuantity: undefined,
        unitCost: material.cost,
        totalCost: calculatedQuantity * material.cost
      };
    });
  }
  
  private findCalculationRule(materialName: string): MaterialCalculationRule | null {
    // Match material name to rule by checking if materialName contains rule type
    return calculationRules.find(rule => 
      materialName.toLowerCase().includes(rule.materialType.toLowerCase())
    ) || null;
  }
  
  calculateTotalCost(materials: CostingMaterial[]): number {
    return materials.reduce((total, material) => {
      const quantity = material.manualQuantity ?? material.calculatedQuantity;
      return total + (quantity * material.unitCost);
    }, 0);
  }
}
```

#### Costing UI Flow

1. User enters: Product Name, Length, Width, Height
2. User selects materials from dropdown (multi-select)
3. System automatically calculates quantities for each material
4. System displays calculated quantities in read-only fields initially
5. User clicks "Edit" button to enable manual quantity adjustment
6. User can override any calculated quantity
7. System recalculates total cost in real-time
8. User saves costing record with both calculated and manual quantities

## WIP Workflow State Management

### WIP State Transitions

```mermaid
stateDiagram-v2
    [*] --> Production: Create Production Entry
    Production --> WIP: Automatic
    WIP --> WIP: Partial Push
    WIP --> FinishedGoods: Full Push
    WIP --> FinishedGoods: Partial Push
    FinishedGoods --> [*]
    
    note right of Production
        Raw materials consumed
        WIP quantity = produced quantity
        Finished quantity = 0
    end note
    
    note right of WIP
        Can push partial quantities
        Multiple pushes allowed
        WIP + Finished = Produced
    end note
    
    note right of FinishedGoods
        Available for dispatch
        Inventory updated
    end note
```


### WIP Data Model

```typescript
interface ProductionRecord {
  id: string;
  productId: string;
  productName: string;
  quantityProduced: number;
  wipQuantity: number;
  finishedQuantity: number;
  status: 'In Production' | 'Partial Finished' | 'Completed';
  pushHistory: Array<{
    pushId: string;
    quantity: number;
    pushedAt: string;
    pushedBy: string;
  }>;
  createdAt: string;
  createdBy: string;
}
```

### WIP Invariant Enforcement

**Core Invariant**: `quantityProduced = wipQuantity + finishedQuantity`

This invariant must be maintained at all times:

```typescript
class WIPManager {
  validateInvariant(record: ProductionRecord): boolean {
    return record.quantityProduced === (record.wipQuantity + record.finishedQuantity);
  }
  
  pushToFinishedGoods(recordId: string, quantity: number): void {
    const record = this.getProductionRecord(recordId);
    
    // Validation
    if (quantity > record.wipQuantity) {
      throw new Error('Cannot push more than available WIP quantity');
    }
    
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }
    
    // Update quantities
    record.wipQuantity -= quantity;
    record.finishedQuantity += quantity;
    
    // Update status
    if (record.wipQuantity === 0) {
      record.status = 'Completed';
    } else {
      record.status = 'Partial Finished';
    }
    
    // Record push history
    record.pushHistory.push({
      pushId: generateId(),
      quantity,
      pushedAt: new Date().toISOString(),
      pushedBy: getCurrentUsername()
    });
    
    // Verify invariant
    if (!this.validateInvariant(record)) {
      throw new Error('Invariant violation detected');
    }
    
    // Update inventory
    this.updateFinishedGoodsInventory(record.productId, quantity);
    
    // Persist
    storageService.updateProductionRecord(record);
  }
}
```

### WIP UI Components

**WIP Inventory View**:
- Table showing all products with non-zero WIP quantities
- Columns: Product Name, WIP Quantity, Finished Quantity, Total Produced, Actions
- "Push to Finished Goods" button for each row

**Push Modal**:
- Product name (read-only)
- Available WIP quantity (read-only)
- Input: Quantity to push (with validation)
- Shows: Resulting WIP and Finished quantities
- Confirm/Cancel buttons


## Opening and Closing Stock Management

### Stock Workflow State Machine

```mermaid
stateDiagram-v2
    [*] --> CheckDate: App Loads
    CheckDate --> CheckOpening: Date Matches Today
    CheckDate --> ResetFlags: Date Changed
    
    ResetFlags --> CheckOpening: Flags Reset
    
    CheckOpening --> BlockingOverlay: No Opening Stock
    CheckOpening --> CheckClosing: Opening Stock Exists
    
    BlockingOverlay --> CheckClosing: User Saves Opening Stock
    
    CheckClosing --> WarningBanner: No Closing Stock
    CheckClosing --> Normal: Closing Stock Exists
    
    WarningBanner --> Normal: User Saves Closing Stock
    Normal --> [*]
```

### Stock Manager Implementation

```typescript
class StockManager {
  private currentDate: string;
  
  constructor() {
    this.currentDate = this.getTodayDate();
  }
  
  getTodayDate(): string {
    return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  }
  
  checkDateChange(): boolean {
    const storedDate = storageService.get<string>('current_date');
    if (storedDate !== this.currentDate) {
      this.resetDailyFlags();
      storageService.set('current_date', this.currentDate);
      return true;
    }
    return false;
  }
  
  resetDailyFlags(): void {
    // Clear opening/closing flags, but keep historical data
    storageService.remove('opening_stock_saved_today');
    storageService.remove('closing_stock_saved_today');
  }
  
  hasOpeningStock(): boolean {
    const saved = storageService.get<boolean>('opening_stock_saved_today');
    return saved === true;
  }
  
  hasClosingStock(): boolean {
    const saved = storageService.get<boolean>('closing_stock_saved_today');
    return saved === true;
  }
  
  saveOpeningStock(data: StockData): void {
    const key = `opening_stock_${this.currentDate}`;
    storageService.set(key, data);
    storageService.set('opening_stock_saved_today', true);
  }
  
  saveClosingStock(data: StockData): void {
    const key = `closing_stock_${this.currentDate}`;
    storageService.set(key, data);
    storageService.set('closing_stock_saved_today', true);
  }
  
  getOpeningStock(date: string): StockData | null {
    const key = `opening_stock_${date}`;
    return storageService.get<StockData>(key);
  }
  
  getClosingStock(date: string): StockData | null {
    const key = `closing_stock_${date}`;
    return storageService.get<StockData>(key);
  }
}
```


### Stock UI Components

**OpeningStockOverlay Component**:
```typescript
// Existing component - behavior preserved
// Renders as full-screen blocking modal
// Prevents interaction with rest of app
// Shows all materials with input fields for quantities
// "Save" button enables app access
```

**ClosingStockBanner Component**:
```typescript
// Existing component - behavior preserved
// Renders as persistent banner at top of all pages
// Shows warning message: "Closing stock not saved for today"
// Clickable - navigates to closing stock page
// Dismisses only when closing stock is saved
```

### Stock Data Structure

```typescript
interface StockData {
  date: string;
  materials: Array<{
    materialId: string;
    materialName: string;
    quantity: number;
    unit: string;
    cost: number;
    totalValue: number;
  }>;
  products: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitCost: number;
    totalValue: number;
  }>;
  totalValue: number;
  savedBy: string;
  savedAt: string;
}
```

## Data Consistency and Inventory Updates

### Inventory Update Rules

All operations that affect inventory must maintain consistency:

#### Production Entry
```typescript
async function createProduction(productId: string, quantity: number): Promise<void> {
  const product = await mockApi.getProduct(productId);
  const inventory = await mockApi.getInventory();
  
  // Validate material availability
  for (const material of product.materials) {
    const inventoryItem = inventory.find(i => i.id === material.materialId);
    const required = material.quantity * quantity;
    
    if (inventoryItem.available < required) {
      throw new Error(`Insufficient ${material.materialName}`);
    }
  }
  
  // Consume raw materials
  for (const material of product.materials) {
    const required = material.quantity * quantity;
    await mockApi.updateInventory(material.materialId, -required);
  }
  
  // Create production record with WIP status
  const production: ProductionRecord = {
    id: generateId(),
    productId,
    productName: product.name,
    quantityProduced: quantity,
    wipQuantity: quantity,
    finishedQuantity: 0,
    status: 'In Production',
    pushHistory: [],
    createdAt: new Date().toISOString(),
    createdBy: getCurrentUsername()
  };
  
  await storageService.addProduction(production);
}
```


#### GRN Entry
```typescript
async function createGRN(grn: GRNRecord): Promise<void> {
  // Add to inventory
  await mockApi.updateInventory(grn.materialId, grn.quantity);
  
  // Store GRN record
  await storageService.addGRN(grn);
}
```

#### Dispatch Entry
```typescript
async function createDispatch(dispatch: DispatchRecord): Promise<void> {
  const product = await mockApi.getProduct(dispatch.productId);
  
  // Validate finished goods availability
  if (product.inventory < dispatch.quantity) {
    throw new Error(`Insufficient inventory for ${dispatch.productName}`);
  }
  
  // Reduce finished goods inventory
  await mockApi.updateProductInventory(dispatch.productId, -dispatch.quantity);
  
  // Store dispatch record
  await storageService.addDispatch(dispatch);
}
```

#### Push to Finished Goods
```typescript
async function pushToFinishedGoods(productionId: string, quantity: number): Promise<void> {
  const production = await mockApi.getProduction(productionId);
  
  // Validate WIP availability (handled by WIPManager)
  if (quantity > production.wipQuantity) {
    throw new Error('Cannot push more than available WIP');
  }
  
  // Update production record
  production.wipQuantity -= quantity;
  production.finishedQuantity += quantity;
  production.status = production.wipQuantity === 0 ? 'Completed' : 'Partial Finished';
  
  // Update finished goods inventory
  await mockApi.updateProductInventory(production.productId, quantity);
  
  // Persist
  await storageService.updateProduction(production);
}
```

### Validation Rules

```typescript
class InventoryValidator {
  validateMaterialAvailability(
    materialId: string,
    required: number,
    inventory: RawMaterial[]
  ): ValidationResult {
    const material = inventory.find(m => m.id === materialId);
    
    if (!material) {
      return { valid: false, error: 'Material not found' };
    }
    
    if (material.available < required) {
      return {
        valid: false,
        error: `Insufficient ${material.name}. Required: ${required}, Available: ${material.available}`
      };
    }
    
    return { valid: true };
  }
  
  validatePositiveQuantity(quantity: number): ValidationResult {
    if (quantity <= 0) {
      return { valid: false, error: 'Quantity must be positive' };
    }
    
    if (!Number.isInteger(quantity)) {
      return { valid: false, error: 'Quantity must be a whole number' };
    }
    
    return { valid: true };
  }
  
  validateDate(dateString: string): ValidationResult {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return { valid: false, error: 'Invalid date format' };
    }
    
    return { valid: true };
  }
}
```


## Error Handling

### Error Categories

1. **Validation Errors**: User input validation failures
2. **Business Logic Errors**: Constraint violations (insufficient stock, negative inventory)
3. **Storage Errors**: localStorage quota exceeded or access denied
4. **Data Integrity Errors**: Invariant violations

### Error Handling Strategy

```typescript
class MockApiError extends Error {
  constructor(
    public code: string,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'MockApiError';
  }
}

class ErrorHandler {
  handle(error: Error): UserFriendlyError {
    if (error instanceof MockApiError) {
      return this.handleMockApiError(error);
    }
    
    if (error.name === 'QuotaExceededError') {
      return {
        title: 'Storage Limit Reached',
        message: 'Please reset demo data to continue.',
        action: 'resetData'
      };
    }
    
    return {
      title: 'Unexpected Error',
      message: 'An unexpected error occurred. Please try again.',
      action: 'retry'
    };
  }
  
  private handleMockApiError(error: MockApiError): UserFriendlyError {
    switch (error.code) {
      case 'INSUFFICIENT_STOCK':
        return {
          title: 'Insufficient Stock',
          message: error.message,
          details: error.details,
          action: 'dismiss'
        };
        
      case 'VALIDATION_ERROR':
        return {
          title: 'Validation Error',
          message: error.message,
          action: 'dismiss'
        };
        
      case 'INVARIANT_VIOLATION':
        return {
          title: 'Data Integrity Error',
          message: 'Data consistency check failed. Please reset demo data.',
          action: 'resetData'
        };
        
      default:
        return {
          title: 'Operation Failed',
          message: error.message,
          action: 'retry'
        };
    }
  }
}
```

### Error UI Components

**ErrorBoundary**: Catch React component errors
**ErrorToast**: Display transient error messages
**ErrorDialog**: Display blocking error messages requiring user action
**ValidationMessage**: Inline form validation errors

### Graceful Degradation

- If localStorage is unavailable, show warning and operate with in-memory state only
- If mock data files fail to load, use minimal fallback data
- If date operations fail, default to current date
- If calculation formulas fail, allow manual entry only


## Testing Strategy

### Testing Approach

The demo application requires a dual testing approach combining **unit tests** for specific scenarios and **integration tests** for workflow validation. Property-based testing is **not applicable** for this feature as it primarily involves UI workflows, localStorage operations, data mocking, and side-effect operations (updating inventory, creating records) rather than pure functions with universal properties.

### Why Property-Based Testing Is Not Applicable

This feature is dominated by:
- **Infrastructure concerns**: localStorage operations, data persistence
- **Side-effect operations**: Creating records, updating inventory, triggering UI state changes
- **Configuration and setup**: Mock data initialization, authentication setup
- **UI workflows**: Multi-step processes with user interactions
- **Stateful operations**: Managing WIP, opening/closing stock state machines

None of these have meaningful universal properties that would benefit from 100+ randomized test iterations. Instead, we need:
- Specific example-based tests for concrete scenarios
- Integration tests for end-to-end workflows
- Manual testing for UI/UX validation

### Unit Testing Strategy

**Test Framework**: Vitest (already used in Vite projects) + React Testing Library

**Test Coverage Areas**:

1. **Mock API Service** (`mockApi.ts`)
   - Test each API method returns expected structure
   - Test async behavior with setTimeout delays
   - Test error conditions (insufficient stock, validation failures)
   - Test data merging logic (base data + localStorage)

2. **Storage Service** (`storageService.ts`)
   - Test get/set/remove operations
   - Test data serialization/deserialization
   - Test handling of missing keys
   - Test quota exceeded scenario

3. **Auth Service** (`authService.ts`)
   - Test login with valid credentials (admin/demo123, manager/demo123, store/demo123)
   - Test login with invalid credentials
   - Test token generation and storage
   - Test permission mapping for each role
   - Test session persistence across page refresh
   - Test logout clears session

4. **Costing Calculator**
   - Test auto-calculation for each material type
   - Test dimension formulas produce expected results
   - Test manual quantity override
   - Test total cost calculation
   - Example: Foam calculation for 6x6x6 mattress
   - Example: Fabric calculation for 6x5x6 mattress
   - Edge case: Zero dimensions
   - Edge case: Very large dimensions

5. **WIP Manager**
   - Test production creates WIP entry
   - Test partial push to finished goods
   - Test full push to finished goods
   - Test invariant enforcement (produced = WIP + finished)
   - Example: Push 50 out of 100 WIP
   - Example: Push remaining 50 WIP
   - Edge case: Attempt to push more than available WIP
   - Edge case: Push zero quantity

6. **Stock Manager**
   - Test date change detection
   - Test opening stock flag reset on date change
   - Test closing stock flag reset on date change
   - Test opening stock save and retrieval
   - Test closing stock save and retrieval
   - Example: Save opening stock for specific date
   - Example: Query opening stock for past date

7. **Inventory Validator**
   - Test material availability validation
   - Test positive quantity validation
   - Test date validation
   - Example: Validate sufficient stock for production
   - Example: Validate insufficient stock error
   - Edge case: Negative quantities
   - Edge case: Non-integer quantities
   - Edge case: Invalid date strings


### Integration Testing Strategy

**Integration Test Scenarios**:

1. **Complete Production Workflow**
   - Login as manager
   - Check material inventory
   - Create production entry
   - Verify materials consumed
   - Verify WIP created
   - Push partial to finished goods
   - Verify inventory updated
   - Push remaining to finished goods
   - Verify production completed

2. **GRN to Production Workflow**
   - Login as store user
   - Create GRN for foam material
   - Verify inventory increased
   - Login as manager
   - Create production using that material
   - Verify inventory decreased

3. **Costing Workflow**
   - Login as manager
   - Navigate to costing page
   - Enter product dimensions
   - Select materials
   - Verify auto-calculated quantities
   - Edit quantities manually
   - Save costing record
   - Verify record in costing list

4. **Opening/Closing Stock Workflow**
   - Login as admin
   - Verify opening stock overlay blocks access
   - Save opening stock
   - Verify overlay dismisses
   - Verify closing stock banner appears
   - Navigate to closing stock page
   - Save closing stock
   - Verify banner dismisses

5. **RBAC Workflow**
   - Login as store user
   - Verify limited menu items visible
   - Attempt to access production page (should redirect)
   - Logout
   - Login as admin
   - Verify all menu items visible
   - Access all pages successfully

6. **Report Generation Workflow**
   - Login as manager
   - Create production, GRN, dispatch records
   - Navigate to reports
   - Generate daily report
   - Verify transactions appear
   - Filter by date range
   - Export to Excel
   - Verify Excel file contents

7. **Demo Reset Workflow**
   - Login as admin
   - Create various records (production, GRN, dispatch)
   - Navigate to admin panel
   - Click reset demo data
   - Confirm reset
   - Verify redirect to login
   - Login again
   - Verify all custom records removed
   - Verify base mock data restored

### Manual Testing Checklist

**UI/UX Validation**:
- [ ] All existing pages render without layout changes
- [ ] All forms work with existing workflows
- [ ] All tables display data correctly
- [ ] All modals open and close properly
- [ ] Navigation menu renders correctly for each role
- [ ] Dashboard charts render with mock data
- [ ] Loading skeletons display during async operations
- [ ] Error messages display appropriately
- [ ] Success toasts appear on save operations
- [ ] Theme toggle works (light/dark mode)

**Performance Validation**:
- [ ] Page navigation < 200ms
- [ ] Form submission feedback < 50ms
- [ ] Table filtering < 300ms
- [ ] Tables with 1000+ rows perform smoothly
- [ ] Dashboard charts with 90+ data points render < 500ms
- [ ] Excel export completes < 2 seconds

**Data Consistency Validation**:
- [ ] Production consumes correct material quantities
- [ ] GRN increases inventory correctly
- [ ] Dispatch decreases finished goods correctly
- [ ] WIP + Finished always equals Produced
- [ ] Negative inventory prevented with error message
- [ ] localStorage persists across browser refresh
- [ ] Date change resets opening/closing flags
- [ ] Historical stock data preserved across date change

**RBAC Validation**:
- [ ] Admin sees all menu items
- [ ] Manager sees limited menu items
- [ ] Store sees limited menu items
- [ ] Unauthorized routes redirect properly
- [ ] PermissionGuard hides restricted components


### Test Implementation Guidelines

**Unit Test Structure**:
```typescript
// Example: mockApi.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mockApi } from '../mockApi';
import { storageService } from '../storageService';

describe('MockAPI Service', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    storageService.clear();
  });
  
  afterEach(() => {
    storageService.clear();
  });
  
  describe('login', () => {
    it('should authenticate admin user with correct credentials', async () => {
      const result = await mockApi.login('admin', 'demo123');
      
      expect(result.token).toBeDefined();
      expect(result.username).toBe('admin');
      expect(result.permissions).toContain('admin');
    });
    
    it('should reject invalid credentials', async () => {
      await expect(mockApi.login('admin', 'wrong')).rejects.toThrow('Invalid credentials');
    });
  });
  
  describe('createProduction', () => {
    it('should consume materials and create WIP entry', async () => {
      const inventory = await mockApi.getInventory();
      const foamBefore = inventory.find(m => m.name === 'Foam 32 Density')?.available;
      
      await mockApi.createProduction('PROD001', 10);
      
      const updatedInventory = await mockApi.getInventory();
      const foamAfter = updatedInventory.find(m => m.name === 'Foam 32 Density')?.available;
      
      expect(foamAfter).toBeLessThan(foamBefore);
      
      const wip = await mockApi.getWIPInventory();
      expect(wip).toContainEqual(expect.objectContaining({
        productId: 'PROD001',
        wipQuantity: 10
      }));
    });
    
    it('should throw error for insufficient materials', async () => {
      await expect(mockApi.createProduction('PROD001', 10000)).rejects.toThrow('Insufficient');
    });
  });
});
```

**Integration Test Structure**:
```typescript
// Example: productionWorkflow.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../contexts/AuthContext';
import { ProductContext } from '../contexts/ProductContext';
import App from '../App';

describe('Production Workflow Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  
  it('should complete full production to finished goods workflow', async () => {
    // Render app with providers
    render(
      <AuthProvider>
        <ProductContext>
          <App />
        </ProductContext>
      </AuthProvider>
    );
    
    // Login
    const usernameInput = screen.getByLabelText(/username/i);
    const passwordInput = screen.getByLabelText(/password/i);
    fireEvent.change(usernameInput, { target: { value: 'manager' } });
    fireEvent.change(passwordInput, { target: { value: 'demo123' } });
    fireEvent.click(screen.getByText(/login/i));
    
    // Navigate to production
    await waitFor(() => screen.getByText(/production/i));
    fireEvent.click(screen.getByText(/production/i));
    
    // Create production entry
    // ... rest of test
  });
});
```

### Continuous Testing

- Run unit tests on every code change (watch mode)
- Run integration tests before commits
- Run full test suite in CI/CD pipeline
- Maintain minimum 80% code coverage for service layer
- Generate coverage reports for review


## Implementation Details

### Phase 1: Mock Service Infrastructure

**Priority**: High  
**Duration**: Estimated 3-4 days

**Tasks**:
1. Create `src/services/mockData/` directory structure
2. Implement mock data generators for all entities
3. Create `storageService.ts` with type-safe localStorage abstraction
4. Create `mockApi.ts` with all API method signatures
5. Implement async simulation with realistic delays (50-200ms)
6. Implement data merging logic (base + localStorage)

**Key Files**:
- `src/services/mockData/suppliers.ts`
- `src/services/mockData/materials.ts`
- `src/services/mockData/products.ts`
- `src/services/mockData/grns.ts`
- `src/services/mockData/production.ts`
- `src/services/mockData/dispatch.ts`
- `src/services/mockData/users.ts`
- `src/services/mockData/index.ts`
- `src/services/storageService.ts`
- `src/services/mockApi.ts`

### Phase 2: Authentication System

**Priority**: High  
**Duration**: Estimated 1-2 days

**Tasks**:
1. Modify `src/utils/authService.ts` to use mock authentication
2. Implement mock JWT token generation
3. Update `AuthContext` to use modified authService
4. Implement permission-based routing guards
5. Update navigation menu to hide unauthorized items

**Modified Files**:
- `src/utils/authService.ts`
- `src/contexts/AuthContext.tsx`
- `src/components/ProtectedRoute.tsx`
- `src/components/AdminRoute.tsx`
- `src/components/Header.tsx`

### Phase 3: API Integration Replacement

**Priority**: High  
**Duration**: Estimated 4-5 days

**Tasks**:
1. Modify `src/utils/api.ts` to route to mockApi
2. Modify `src/utils/inventoryApi.ts` to use mockApi
3. Modify `src/utils/productionApi.ts` to use mockApi
4. Modify `src/utils/grnApi.ts` to use mockApi
5. Modify `src/utils/castingApi.ts` to use mockApi
6. Remove or comment out `axiosInstance` usage
7. Test all API routes still work

**Modified Files**:
- `src/utils/api.ts`
- `src/utils/inventoryApi.ts`
- `src/utils/productionApi.ts`
- `src/utils/grnApi.ts`
- `src/utils/castingApi.ts`

### Phase 4: Costing with Auto-Calculation

**Priority**: Medium  
**Duration**: Estimated 2-3 days

**Tasks**:
1. Create `CostingCalculator` class with dimension formulas
2. Modify Costing page to implement auto-calculation
3. Add manual quantity override functionality
4. Add real-time total cost calculation
5. Integrate with mockApi and storageService

**New Files**:
- `src/utils/costingCalculator.ts`

**Modified Files**:
- `src/pages/Costing.tsx`

### Phase 5: WIP Workflow Implementation

**Priority**: Medium  
**Duration**: Estimated 2-3 days

**Tasks**:
1. Create `WIPManager` class with invariant enforcement
2. Modify production entry to create WIP instead of finished goods
3. Create WIP inventory view page
4. Implement "Push to Finished Goods" modal with validation
5. Add push history tracking

**New Files**:
- `src/utils/wipManager.ts`
- `src/pages/WIP.tsx` (if not exists)
- `src/components/PushToFinishedModal.tsx`

**Modified Files**:
- `src/pages/Production.tsx`
- `src/utils/productionApi.ts`


### Phase 6: Opening/Closing Stock

**Priority**: Medium  
**Duration**: Estimated 1-2 days

**Tasks**:
1. Create `StockManager` class with date change detection
2. Verify `OpeningStockOverlay` component behavior
3. Verify `ClosingStockBanner` component behavior
4. Implement date-based flag reset logic
5. Integrate with mockApi and storageService

**New Files**:
- `src/utils/stockManager.ts`

**Modified Files**:
- `src/components/OpeningStockOverlay.tsx` (verify only)
- `src/components/ClosingStockBanner.tsx` (verify only)
- `src/App.tsx` (add StockManager initialization)

### Phase 7: Report Generation

**Priority**: Medium  
**Duration**: Estimated 2-3 days

**Tasks**:
1. Implement report data aggregation in mockApi
2. Generate historical transaction data for 30+ days
3. Verify date filtering works correctly
4. Verify Excel export functionality
5. Test all report types (daily, weekly, monthly, GRN, production, inventory, WIP)

**Modified Files**:
- `src/services/mockApi.ts` (add report methods)
- `src/pages/Reports.tsx` (verify)
- `src/pages/DailyReport.tsx` (verify)
- `src/pages/WeeklyReport.tsx` (verify)
- All report pages

### Phase 8: White Labeling

**Priority**: Low  
**Duration**: Estimated 1 day

**Tasks**:
1. Replace "Nimmadhi" with "Mattress ERP Demo" in all files
2. Update application title in HTML
3. Replace or remove company logos
4. Update login page branding
5. Verify no client-specific terminology remains

**Modified Files**:
- `index.html`
- `src/components/Header.tsx`
- `src/pages/Login.tsx`
- `src/assets/logo.png` (if exists)
- Search and replace across all files

### Phase 9: Demo Reset Functionality

**Priority**: Low  
**Duration**: Estimated 1 day

**Tasks**:
1. Add "Reset Demo Data" button to admin panel
2. Implement reset confirmation dialog
3. Clear all localStorage keys
4. Reload initial mock data
5. Logout and redirect to login

**Modified Files**:
- `src/pages/Admin.tsx`
- `src/services/mockApi.ts` (add resetDemoData method)

### Phase 10: Testing and Validation

**Priority**: High  
**Duration**: Estimated 3-4 days

**Tasks**:
1. Write unit tests for all service layer code
2. Write integration tests for key workflows
3. Perform manual testing with checklist
4. Performance testing and optimization
5. Cross-browser testing
6. localStorage quota testing

### Implementation Sequence

```mermaid
gantt
    title Implementation Timeline
    dateFormat  YYYY-MM-DD
    section Infrastructure
    Mock Services           :a1, 2024-01-01, 4d
    section Auth
    Authentication          :a2, after a1, 2d
    section Core
    API Replacement         :a3, after a2, 5d
    section Features
    Costing                 :a4, after a3, 3d
    WIP Workflow           :a5, after a3, 3d
    Stock Management       :a6, after a5, 2d
    Reports                :a7, after a6, 3d
    section Polish
    White Labeling         :a8, after a7, 1d
    Demo Reset             :a9, after a7, 1d
    section Validation
    Testing                :a10, after a9, 4d
```


## Performance Considerations

### Optimization Strategies

1. **Lazy Loading**
   - Load mock data files on-demand rather than all at once
   - Use React.lazy() for page components
   - Defer loading of report data until user navigates to reports

2. **Memoization**
   - Cache calculated values (costing totals, WIP summaries)
   - Use React.memo() for expensive component renders
   - Memoize mock data merging results

3. **Virtual Scrolling**
   - Already implemented with react-window for large tables
   - Ensure mock data generators don't slow down rendering
   - Test with 1000+ row tables

4. **localStorage Optimization**
   - Store only diffs/changes rather than full datasets
   - Compress data if approaching quota (5-10MB typical limit)
   - Implement cleanup strategy for old records

5. **Async Operations**
   - Keep setTimeout delays realistic but minimal (50-200ms)
   - Use Promise.all() for parallel operations
   - Avoid blocking the UI thread

### Performance Budgets

- **Initial Load**: < 2 seconds
- **Page Navigation**: < 200ms
- **Form Submission**: < 50ms feedback, < 300ms completion
- **Table Filtering**: < 300ms
- **Report Generation**: < 1 second
- **Excel Export**: < 2 seconds
- **Chart Rendering**: < 500ms

### Monitoring

- Use React DevTools Profiler for component render times
- Monitor localStorage usage with performance.storage API
- Track user-perceived performance with navigation timing
- Log slow operations to console in development mode

## Security Considerations

### Browser-Only Security

Since this is a demo application running entirely in the browser, traditional backend security measures don't apply. However, we should still consider:

1. **Demo Credential Protection**
   - Clearly mark as demo credentials in code comments
   - Do not use real credentials or API keys
   - Document that this is not production-secure

2. **localStorage Security**
   - Data is stored in plaintext (acceptable for demo)
   - No sensitive customer data should be used
   - Clear demo disclaimer that data is not secure

3. **Mock Token Generation**
   - Generate realistic-looking tokens for authenticity
   - Do not implement actual cryptographic signing
   - Token validation is purely client-side

4. **XSS Prevention**
   - Still sanitize user inputs displayed in UI
   - Use React's built-in XSS protection
   - Validate data from localStorage before use

### Demo Disclaimers

Add clear disclaimers in:
- Login page: "This is a demo application. Do not enter real credentials."
- Admin panel: "Demo data only. Not connected to production systems."
- Documentation: "This application is for demonstration purposes only."


## Deployment Considerations

### Build Configuration

**Vite Configuration** (`vite.config.ts`):
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Optimize for demo deployment
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          utils: ['date-fns', 'xlsx', 'fuse.js']
        }
      }
    }
  },
  // Remove API proxy since we're not calling backend
  server: {
    proxy: undefined
  }
});
```

### Environment Variables

Remove or disable backend-related environment variables:

```bash
# .env.demo (for demo builds)
VITE_DEMO_MODE=true
VITE_API_BASE_URL=  # Empty or remove
```

### Static Hosting

The demo application is a pure static SPA and can be hosted on:
- AWS S3 + CloudFront
- Netlify
- Vercel
- GitHub Pages
- Any static file hosting

**Routing Configuration**:
Ensure all routes redirect to `index.html` for client-side routing:

**Netlify** (`_redirects`):
```
/*    /index.html   200
```

**Vercel** (`vercel.json`):
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Demo Deployment Checklist

- [ ] Remove all backend API endpoints from environment variables
- [ ] Verify no axios calls to external APIs
- [ ] Test demo with clean browser (no localStorage)
- [ ] Test demo after reset
- [ ] Verify all mock data loads correctly
- [ ] Test on multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Test on mobile devices
- [ ] Verify localStorage quota handling
- [ ] Check console for errors or warnings
- [ ] Validate all features work offline (after initial load)

## Maintenance and Updates

### Mock Data Updates

To update mock data for new demonstration scenarios:

1. Edit files in `src/services/mockData/`
2. Adjust historical data generators
3. Test data consistency
4. Increment `DATA_VERSION` in storageService
5. Deploy updated version

### Adding New Features

To add new features to the demo:

1. Add new mock data structures in `mockData/`
2. Add new methods to `mockApi.ts`
3. Update `storageService.ts` for persistence
4. Add UI components (following existing patterns)
5. Add unit and integration tests
6. Update this design document

### Troubleshooting Common Issues

**Issue**: localStorage quota exceeded  
**Solution**: Implement data cleanup or compression, add reset demo prompt

**Issue**: Mock data not loading  
**Solution**: Check browser console, verify import paths, check for syntax errors

**Issue**: Date-based features not working  
**Solution**: Verify system date is correct, check StockManager date formatting

**Issue**: Permissions not enforced  
**Solution**: Check authService permissions array, verify PermissionGuard usage

**Issue**: Inventory inconsistency  
**Solution**: Use demo reset, check WIPManager invariant validation

## Appendix

### Mock Data Samples

#### Complete Supplier List
1. ABC Foam Industries - Foam supplier
2. South India Fabrics - Fabric supplier
3. Premium Sleep Components - Spring units and hardware
4. Elite Mattress Supplies - Adhesive and chemicals
5. Comfort Materials Pvt Ltd - Mixed materials distributor

#### Complete Material List
1. Foam 32 Density (kg)
2. Foam 40 Density (kg)
3. Foam 50 Density (kg)
4. Quilted Fabric (sq ft)
5. Knitted Fabric (sq ft)
6. Border Tape (ft)
7. Zipper (ft)
8. Thread (meters)
9. Adhesive (kg)
10. Spring Units (units)

#### Complete Product List
1. Comfort Plus 6x6 - Mid-range foam mattress
2. Royal Sleep 6x5 - Economy foam mattress
3. Premium Orthopedic 6x6 - High-density orthopedic
4. Hotel Collection 6x4 - Commercial-grade mattress
5. Luxury Comfort 5x6 - Premium foam with extra quilting

### localStorage Key Reference

```typescript
const STORAGE_KEYS = {
  // Auth
  'auth_token': string,
  'auth_username': string,
  'auth_permissions': string[],
  
  // Data
  'demo_inventory': RawMaterial[],
  'demo_production': ProductionRecord[],
  'demo_grn': GRNRecord[],
  'demo_dispatch': DispatchRecord[],
  'demo_costing': CostingRecord[],
  'demo_suppliers': Supplier[],
  'demo_wip': WIPItem[],
  
  // Stock
  'demo_opening_stock_YYYY-MM-DD': StockData,
  'demo_closing_stock_YYYY-MM-DD': StockData,
  'opening_stock_saved_today': boolean,
  'closing_stock_saved_today': boolean,
  'current_date': string,
  
  // Metadata
  'demo_last_reset': string,
  'demo_data_version': number
};
```

### API Method Reference

```typescript
// Complete mockApi interface
interface MockApiService {
  // Auth
  login(username: string, password: string): Promise<LoginResponse>;
  logout(): Promise<void>;
  
  // Inventory
  getInventory(): Promise<RawMaterial[]>;
  updateInventory(materialId: string, delta: number): Promise<void>;
  addMaterial(material: RawMaterial): Promise<void>;
  deleteMaterial(materialId: string): Promise<void>;
  
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(productId: string): Promise<Product>;
  addProduct(product: Product): Promise<void>;
  updateProductInventory(productId: string, delta: number): Promise<void>;
  
  // Production
  createProduction(productId: string, quantity: number): Promise<ProductionResponse>;
  getProductionHistory(startDate?: string, endDate?: string): Promise<ProductionRecord[]>;
  getProduction(productionId: string): Promise<ProductionRecord>;
  updateProduction(production: ProductionRecord): Promise<void>;
  undoProduction(productionId: string): Promise<void>;
  
  // WIP
  getWIPInventory(): Promise<WIPItem[]>;
  pushToFinishedGoods(productionId: string, quantity: number): Promise<void>;
  
  // GRN
  createGRN(grn: GRNRecord): Promise<void>;
  getGRNHistory(startDate?: string, endDate?: string): Promise<GRNRecord[]>;
  
  // Dispatch
  createDispatch(dispatch: DispatchRecord): Promise<void>;
  getDispatchHistory(startDate?: string, endDate?: string): Promise<DispatchRecord[]>;
  
  // Costing
  saveCostingRecord(costing: CostingRecord): Promise<void>;
  getCostingRecords(): Promise<CostingRecord[]>;
  deleteCostingRecord(costingId: string): Promise<void>;
  
  // Suppliers
  getSuppliers(): Promise<Supplier[]>;
  addSupplier(supplier: Supplier): Promise<void>;
  
  // Reports
  getDailyReport(date: string, username: string): Promise<DailyReportData>;
  getWeeklyReport(startDate: string, endDate: string, username: string): Promise<WeeklyReportData>;
  getMonthlyReport(month: string, username: string): Promise<MonthlyReportData>;
  
  // Stock
  saveOpeningStock(date: string, data: StockData): Promise<void>;
  getOpeningStock(date: string): Promise<StockData | null>;
  saveClosingStock(date: string, data: StockData): Promise<void>;
  getClosingStock(date: string): Promise<StockData | null>;
  
  // Admin
  resetDemoData(): Promise<void>;
}
```

## Summary

This design provides a comprehensive blueprint for transforming the Mattress ERP application into a fully functional demo mode. The architecture preserves all existing UI and workflows while replacing backend dependencies with a clean, maintainable mock service layer. The design addresses all 15 requirements from the requirements document while maintaining data consistency, realistic behavior, and professional presentation suitable for sales demonstrations.

Key architectural decisions:
- Centralized mock service layer for maintainability
- localStorage persistence for realistic demo sessions
- Clean separation between data layer and presentation layer
- No changes to existing UI components
- Comprehensive validation and error handling
- Support for multi-day demonstrations with data persistence

The implementation can be executed in phases, allowing for incremental development and testing. The mock service architecture is extensible for future demo features while maintaining the integrity of the original application design.
