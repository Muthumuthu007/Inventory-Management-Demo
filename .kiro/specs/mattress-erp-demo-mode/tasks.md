# Implementation Plan: Mattress ERP Demo Mode

## Overview

This implementation plan transforms the existing Mattress ERP React application into a fully functional demo application by replacing all backend API dependencies with a mock service layer. The implementation follows a phased approach covering mock infrastructure, authentication, API integration, business logic (costing, stock management), reporting, white labeling, and demo reset functionality.

**Key Implementation Strategy:**
- Three-layer architecture: Presentation → Service → Data
- localStorage-based persistence with data merging
- TypeScript for type safety across all mock services
- Preserve all existing UI components and workflows
- Incremental validation at each checkpoint

## Tasks

- [x] 1. Set up mock service infrastructure
  - [x] 1.1 Create mock data directory structure and base types
    - Create `src/services/mockData/` directory
    - Create `src/services/mockData/index.ts` for centralized exports
    - Define TypeScript interfaces for all data models (Supplier, RawMaterial, Product, GRNRecord, ProductionRecord, DispatchRecord, CostingRecord, StockData)
    - Create `src/types/mockData.ts` with all interface definitions
    - _Requirements: 13.1, 13.2, 13.8_

  - [x] 1.2 Create storageService for localStorage abstraction
    - Create `src/services/storageService.ts`
    - Implement generic get/set/remove/clear methods with TypeScript generics
    - Implement domain-specific methods (getInventory, setInventory, getProduction, addProduction, getGRNs, etc.)
    - Define STORAGE_KEYS constant with all localStorage keys
    - Implement data validation and error handling
    - _Requirements: 13.7, 13.8_

  - [x] 1.3 Generate realistic mock data files
    - Create `src/services/mockData/suppliers.ts` with 5 supplier records
    - Create `src/services/mockData/materials.ts` with 10+ raw material types
    - Create `src/services/mockData/products.ts` with 5 product records
    - Create `src/services/mockData/grns.ts` with 30+ days of GRN history
    - Create `src/services/mockData/production.ts` with 30+ days of production history
    - Create `src/services/mockData/dispatch.ts` with 30+ days of dispatch history
    - Create `src/services/mockData/inventory.ts` with current inventory levels
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 2.7, 2.8, 2.9_

- [x] 2. Checkpoint - Verify mock infrastructure setup

- [x] 3. Implement mock authentication system
  - [x] 3.1 Create demo user definitions and modify authService
    - Create `src/services/mockData/users.ts` with 3 demo users (admin/demo123, manager/demo123, store/demo123)
    - Define permissions for each role
    - Modify `src/services/authService.ts` for frontend-only auth
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.8_

  - [x] 3.2 Update AuthContext to use modified authService
    - Modify `src/contexts/AuthContext.tsx` to call modified authService
    - Remove all backend API dependencies
    - _Requirements: 3.1, 3.5, 3.6_

- [x] 4. Implement frontend RBAC system
  - [x] 4.1 Update permission checking logic
    - Verify PermissionContext, ProtectedRoute, AdminRoute, PermissionGuard work
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 4.2 Test role-based access for all user types
    - Test admin, manager, store role access/denial
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.7_

- [x] 5. Checkpoint - Verify authentication and RBAC

- [x] 6. Create centralized mockApi service
  - [x] 6.1 Create mockApi service with data merging logic
    - Create `src/services/mockApi.ts`
    - Implement data merging and async delays
    - _Requirements: 13.3, 13.5, 13.6, 13.10_

  - [x] 6.2 Implement authentication API methods

  - [x] 6.3 Implement inventory API methods

  - [x] 6.4 Implement production API methods

  - [x] 6.5 Implement GRN API methods

  - [x] 6.6 Implement dispatch API methods

  - [x] 6.7 Implement supplier API methods

- [x] 7. Checkpoint - Verify mockApi core operations

- [x] 8. Replace API client calls with mockApi
  - [x] 8.1 Modify api utility files to use mockApi

  - [x] 8.2 Modify inventoryApi to use mockApi

  - [x] 8.3 Modify productionApi to use mockApi

  - [x] 8.4 Modify grnApi to use mockApi

  - [x] 8.5 Modify castingApi to use mockApi

- [x] 9. Checkpoint - Verify API integration replacement

- [x] 10. Implement costing service
  - [x] 10.1 Create CostingCalculator class
    - Create `src/services/costingCalculator.ts`
    - Implement calculation rules for materials
    - _Requirements: 6.1, 6.2, 6.3, 6.8_

  - [x] 10.2 Implement costing API methods in mockApi
    - Add costing CRUD operations to mockApi
    - _Requirements: 1.4, 5.3_

- [x] 11. Implement stock management service
  - [x] 11.1 Create StockManager class
    - Create `src/services/stockManager.ts`
    - Implement date change detection and flag management
    - Implement opening/closing stock operations
    - _Requirements: 8.1, 8.3, 8.4, 8.8, 8.10_

  - [x] 11.2 Implement stock API methods in mockApi
    - Add opening/closing stock operations to mockApi
    - _Requirements: 5.6, 5.7, 5.8_

- [x] 12. Checkpoint - Verify costing and stock services
  - Verify CostingCalculator formulas work correctly
  - Verify StockManager flag management works
  - Test opening/closing stock persistence

- [x] 13. Verify UI integration
  - [x] 13.1 Verify Costing page uses mockApi
    - Test costing page loads and saves data via mockApi
    - Test costing calculations display correctly

  - [x] 13.2 Verify stock overlay/banner components
    - Verify OpeningStockOverlay displays when needed
    - Verify ClosingStockBanner displays when needed

  - [x] 13.3 Verify Production page
    - Test production creates records and updates inventory
    - Test undo production restores materials

  - [x] 13.4 Verify GRN page
    - Test GRN creates records and updates inventory

  - [x] 13.5 Verify Dispatch page
    - Test dispatch creates records and reduces inventory

  - [x] 13.6 Verify Dashboard page
    - Test dashboard displays data from mockApi

- [x] 14. Checkpoint - Verify UI integration

- [x] 15. Implement white labeling
  - [x] 15.1 Remove client-specific branding
    - Search for "Nimmadhi" references and replace
    - Update application title to "Mattress ERP Demo"
    - _Requirements: 10.1, 10.2, 10.3, 10.6, 10.7_

  - [x] 15.2 Verify mock data uses generic names
    - _Requirements: 10.4_

- [x] 16. Implement demo reset functionality
  - [x] 16.1 Add reset method to mockApi
    - Implement `resetDemoData()` to clear localStorage
    - _Requirements: 12.3, 12.4_

  - [x] 16.2 Add reset button to admin settings
    - Add "Reset Demo Data" button (admin only)
    - Implement confirmation dialog
    - _Requirements: 12.1, 12.2, 12.5, 12.6, 12.7_

- [x] 17. Checkpoint - Verify white labeling and reset

- [x] 18. Final validation
  - [x] 18.1 Test data consistency
    - Test inventory updates from production/GRN/dispatch
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [x] 18.2 Verify no external API calls
    - Use browser DevTools to confirm no HTTP requests
    - _Requirements: 1.1, 1.2_

  - [x] 18.3 Test localStorage persistence
    - Test data persists across browser refresh
    - _Requirements: 5.1-5.10_

- [x] 19. Final checkpoint - Demo ready
  - Ensure demo application is ready for sales demonstrations

## Notes

- WIP (Work-In-Progress) feature has been removed from scope - production goes directly to finished goods
- Tasks are designed to be completed incrementally
- All mock services use TypeScript for type safety
- Preserve all existing UI components and workflows
- Focus on data consistency and realistic behavior

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["3.2"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["4.2", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3", "6.4", "6.5", "6.6", "6.7"] },
    { "id": 7, "tasks": ["8.1", "8.2", "8.3", "8.4", "8.5"] },
    { "id": 8, "tasks": ["10.1", "10.2"] },
    { "id": 9, "tasks": ["11.1", "11.2"] },
    { "id": 10, "tasks": ["13.1", "13.2", "13.3", "13.4", "13.5", "13.6"] },
    { "id": 11, "tasks": ["15.1", "15.2"] },
    { "id": 12, "tasks": ["16.1", "16.2"] },
    { "id": 13, "tasks": ["18.1", "18.2", "18.3"] }
  ]
}
```
