# Requirements Document

## Introduction

This document specifies the requirements for transforming a cloned Mattress ERP frontend application into a fully functional demo application. The demo application will replace all backend API dependencies with realistic mock data while preserving existing UI, workflows, and functionality. The demo is intended for showcasing to prospective mattress manufacturers during sales presentations.

## Glossary

- **Demo_Application**: The cloned frontend-only Mattress ERP application with mock data services
- **Mock_Data_Service**: A service layer that provides realistic demo data without backend API calls
- **Local_Storage**: Browser-based persistent storage for demo user actions
- **Authentication_Service**: Frontend-only authentication mechanism for demo users
- **RBAC_System**: Role-Based Access Control system implemented on the frontend
- **Costing_Calculator**: Component that automatically calculates material quantities based on product dimensions
- **WIP_Manager**: Work-in-Progress tracking system for production workflow
- **Stock_Manager**: System managing opening and closing stock workflows
- **API_Client**: The existing axios-based API service that needs replacement
- **Production_Module**: The module handling mattress production entries and tracking
- **Inventory_Module**: The module managing raw materials and finished goods inventory
- **GRN_Module**: Goods Receipt Note module for recording material receipts
- **Dispatch_Module**: Module for tracking finished goods dispatch
- **Report_Module**: Module generating various business reports

## Requirements

### Requirement 1: API Dependency Removal

**User Story:** As a demo administrator, I want all backend API dependencies removed, so that the demo application runs entirely in the browser without external services.

#### Acceptance Criteria

1. THE Demo_Application SHALL NOT make any HTTP requests to external APIs during operation
2. WHEN the application initializes, THE Mock_Data_Service SHALL load demo data from local JavaScript files
3. THE Demo_Application SHALL replace all API_Client calls with Mock_Data_Service method calls
4. FOR ALL modules (Dashboard, Inventory, Production, Costing, GRN, Reports, Suppliers, Users, Opening Stock, Closing Stock, WIP, Dispatch), THE Demo_Application SHALL use mock data services instead of API calls
5. THE Mock_Data_Service SHALL provide data structures identical to the original API responses

### Requirement 2: Realistic Demo Data Generation

**User Story:** As a sales representative, I want realistic mattress factory data, so that prospects see a convincing demonstration of the system in use.

#### Acceptance Criteria

1. THE Mock_Data_Service SHALL provide at least 5 supplier records (ABC Foam Industries, South India Fabrics, Premium Sleep Components, Elite Mattress Supplies, Comfort Materials Pvt Ltd)
2. THE Mock_Data_Service SHALL provide at least 10 raw material types including Foam 32/40/50 Density, Quilted Fabric, Knitted Fabric, Border Tape, Adhesive, and Spring Units
3. THE Mock_Data_Service SHALL provide at least 5 product records (Comfort Plus, Royal Sleep, Premium Orthopedic, Hotel Collection, Luxury Comfort)
4. THE Mock_Data_Service SHALL populate all tables with at least 30 days of historical transaction data
5. WHEN dashboard charts are rendered, THE Mock_Data_Service SHALL provide data points spanning at least 3 months
6. THE Mock_Data_Service SHALL include realistic inventory levels (between 100 and 10000 units) for all raw materials
7. THE Mock_Data_Service SHALL include realistic production quantities (between 10 and 500 units per day) for finished goods
8. THE Mock_Data_Service SHALL generate realistic GRN records with quantities between 500 and 5000 units
9. THE Mock_Data_Service SHALL generate realistic dispatch records with quantities between 50 and 300 units

### Requirement 3: Demo Authentication System

**User Story:** As a demo user, I want to log in with demo credentials, so that I can experience the system with appropriate role permissions.

#### Acceptance Criteria

1. THE Authentication_Service SHALL NOT make API calls for login validation
2. WHEN a user enters username "admin" and password "demo123", THE Authentication_Service SHALL authenticate successfully with admin role
3. WHEN a user enters username "manager" and password "demo123", THE Authentication_Service SHALL authenticate successfully with manager role
4. WHEN a user enters username "store" and password "demo123", THE Authentication_Service SHALL authenticate successfully with store role
5. WHEN authentication succeeds, THE Authentication_Service SHALL store the user session in Local_Storage
6. WHEN the page refreshes, THE Authentication_Service SHALL restore the user session from Local_Storage
7. IF a user enters invalid credentials, THEN THE Authentication_Service SHALL display "Invalid credentials" error message
8. THE Authentication_Service SHALL generate a mock JWT token for the authenticated user

### Requirement 4: Frontend Role-Based Access Control

**User Story:** As a demo administrator, I want different user roles to have different access levels, so that prospects understand the system's permission capabilities.

#### Acceptance Criteria

1. WHEN a user with admin role is authenticated, THE RBAC_System SHALL grant access to all modules
2. WHEN a user with manager role is authenticated, THE RBAC_System SHALL grant access to Dashboard, Inventory, Production, Costing, and Reports modules
3. WHEN a user with manager role is authenticated, THE RBAC_System SHALL deny access to Users, Suppliers, and Admin modules
4. WHEN a user with store role is authenticated, THE RBAC_System SHALL grant access to Inventory, GRN, and Reports modules
5. WHEN a user with store role is authenticated, THE RBAC_System SHALL deny access to Dashboard, Production, Costing, Users, Suppliers, and Admin modules
6. THE RBAC_System SHALL hide navigation menu items for modules the user cannot access
7. WHEN a user attempts to access a denied route directly, THE RBAC_System SHALL redirect to an unauthorized page

### Requirement 5: Local Data Persistence

**User Story:** As a demo user, I want my actions to persist across browser sessions, so that the demo maintains state during multi-day presentations.

#### Acceptance Criteria

1. WHEN a user adds a new supplier, THE Demo_Application SHALL store the supplier record in Local_Storage
2. WHEN a user creates a GRN record, THE Demo_Application SHALL store the GRN record in Local_Storage
3. WHEN a user creates a costing record, THE Demo_Application SHALL store the costing record in Local_Storage
4. WHEN a user adds a production entry, THE Demo_Application SHALL store the production entry in Local_Storage
5. WHEN a user updates inventory quantities, THE Demo_Application SHALL store the updated quantities in Local_Storage
6. WHEN a user saves opening stock, THE Demo_Application SHALL store the opening stock data in Local_Storage
7. WHEN a user saves closing stock, THE Demo_Application SHALL store the closing stock data in Local_Storage
8. WHEN the page refreshes, THE Demo_Application SHALL load all user-modified data from Local_Storage
9. WHEN a user deletes a record, THE Demo_Application SHALL remove the record from Local_Storage
10. THE Demo_Application SHALL merge Local_Storage data with Mock_Data_Service data on initialization

### Requirement 6: Costing Workflow with Auto-Calculation

**User Story:** As a production manager, I want to enter product dimensions and materials and have quantities calculated automatically, so that costing is accurate and efficient.

#### Acceptance Criteria

1. WHEN a user creates a new costing record, THE Costing_Calculator SHALL display input fields for Product Name, Length, Width, Height, and Raw Materials selection
2. THE Costing_Calculator SHALL NOT display quantity input fields for raw materials during initial entry
3. WHEN a user selects raw materials and enters dimensions, THE Costing_Calculator SHALL automatically calculate required material quantities based on dimension formulas
4. WHEN the calculated quantities are displayed, THE Costing_Calculator SHALL allow users to manually edit the quantity values
5. WHEN a user saves a costing record, THE Demo_Application SHALL store the record with product name, dimensions, materials, calculated quantities, and any manual adjustments
6. WHEN a user views existing costing records, THE Demo_Application SHALL display a table with Product Name, Dimensions, Materials, Quantities, and Total Cost columns
7. WHEN a user clicks delete on a costing record, THE Demo_Application SHALL remove the record from the system
8. THE Costing_Calculator SHALL calculate total cost as the sum of (material quantity × material unit cost) for all materials

### Requirement 7: Work-in-Progress Workflow

**User Story:** As a production supervisor, I want to track production through work-in-progress and finished goods stages, so that I know exactly where inventory is in the production pipeline.

#### Acceptance Criteria

1. WHEN a user enters a production record, THE Production_Module SHALL create an entry with product name, quantity, and status "In Production"
2. WHEN production is entered, THE WIP_Manager SHALL add the produced quantity to WIP inventory
3. WHEN a user views WIP inventory, THE WIP_Manager SHALL display all products with non-zero WIP quantities
4. WHEN a user clicks "Push to Finished Goods" on a WIP item, THE WIP_Manager SHALL display a modal allowing partial or full quantity transfer
5. WHEN a user pushes quantity to finished goods, THE WIP_Manager SHALL reduce WIP quantity by the transferred amount
6. WHEN a user pushes quantity to finished goods, THE Inventory_Module SHALL increase finished goods inventory by the transferred amount
7. FOR ALL products, THE WIP_Manager SHALL maintain the invariant: Produced Quantity = WIP Quantity + Finished Quantity
8. WHEN a user views a product's production history, THE Demo_Application SHALL display produced quantity, WIP quantity, and finished quantity separately
9. IF a user attempts to push more quantity than available in WIP, THEN THE WIP_Manager SHALL display an error message and prevent the transfer

### Requirement 8: Opening and Closing Stock Workflows

**User Story:** As a store manager, I want to be prompted to enter opening and closing stock, so that daily inventory reconciliation is enforced.

#### Acceptance Criteria

1. WHEN the application loads and no opening stock is saved for the current date, THE Stock_Manager SHALL display a full-screen blocking overlay
2. THE Stock_Manager SHALL prevent access to all other application features until opening stock is saved
3. WHEN a user saves opening stock, THE Stock_Manager SHALL store the data in Local_Storage with the current date
4. WHEN a user saves opening stock, THE Stock_Manager SHALL dismiss the blocking overlay and allow normal application access
5. WHEN the application loads and opening stock exists but no closing stock is saved for the current date, THE Stock_Manager SHALL display a persistent warning banner at the top of the screen
6. THE Stock_Manager SHALL display the warning banner on all pages until closing stock is saved
7. WHEN a user clicks the warning banner, THE Stock_Manager SHALL navigate to the closing stock entry page
8. WHEN a user saves closing stock, THE Stock_Manager SHALL store the data in Local_Storage with the current date
9. WHEN a user saves closing stock, THE Stock_Manager SHALL dismiss the warning banner
10. WHEN the date changes, THE Stock_Manager SHALL reset the opening stock and closing stock flags

### Requirement 9: Comprehensive Reports with Mock Data

**User Story:** As a business analyst, I want all reports to display realistic data, so that prospects understand the reporting capabilities.

#### Acceptance Criteria

1. WHEN a user views the Daily Report, THE Report_Module SHALL display production, consumption, and dispatch data for the selected date
2. WHEN a user views the Weekly Report, THE Report_Module SHALL display aggregated data for the selected week
3. WHEN a user views the Monthly Report, THE Report_Module SHALL display aggregated data for the selected month
4. WHEN a user views the GRN Report, THE Report_Module SHALL display all goods receipt notes with supplier, material, quantity, and date
5. WHEN a user views the Production Report, THE Report_Module SHALL display all production entries with product, quantity, date, and status
6. WHEN a user views the Inventory Report, THE Report_Module SHALL display current stock levels for all materials and products
7. WHEN a user views the WIP Report, THE Report_Module SHALL display all work-in-progress items with quantities
8. THE Report_Module SHALL populate all reports with at least 30 days of historical data
9. THE Report_Module SHALL support date range filtering for all time-based reports
10. THE Report_Module SHALL support export to Excel functionality using the existing xlsx library

### Requirement 10: White Labeling and Generic Branding

**User Story:** As a sales representative, I want the demo to have generic branding, so that it can be shown to any prospective mattress manufacturer without client-specific references.

#### Acceptance Criteria

1. THE Demo_Application SHALL NOT display "Nimmadhi" or any client-specific company names in the user interface
2. THE Demo_Application SHALL display "Mattress ERP Demo" as the application title in the header
3. THE Demo_Application SHALL replace any client-specific logos with a generic application logo or text
4. THE Demo_Application SHALL use generic supplier names in demo data (ABC Foam Industries, South India Fabrics, etc.)
5. THE Demo_Application SHALL NOT include any client-specific business logic or custom workflows
6. THE Demo_Application SHALL use generic terminology (e.g., "Factory", "Manufacturer", "Production Unit") instead of client names
7. WHEN a user views the login page, THE Demo_Application SHALL display "Mattress ERP Demo Platform" as the page title
8. THE Demo_Application SHALL remove or anonymize any client-specific configuration files

### Requirement 11: Data Consistency and Integrity

**User Story:** As a demo administrator, I want data operations to maintain consistency, so that the demo behaves like a real production system.

#### Acceptance Criteria

1. WHEN a production entry consumes raw materials, THE Inventory_Module SHALL reduce raw material quantities accordingly
2. WHEN a GRN is entered, THE Inventory_Module SHALL increase raw material quantities accordingly
3. WHEN finished goods are dispatched, THE Inventory_Module SHALL reduce finished goods quantities accordingly
4. IF a production entry would result in negative raw material inventory, THEN THE Production_Module SHALL display an error message and prevent the production
5. IF a dispatch entry would result in negative finished goods inventory, THEN THE Dispatch_Module SHALL display an error message and prevent the dispatch
6. THE Demo_Application SHALL validate all numeric inputs to ensure they are positive numbers
7. THE Demo_Application SHALL validate all date inputs to ensure they are valid dates
8. WHEN a user edits a historical production record, THE Demo_Application SHALL recalculate affected inventory levels
9. WHEN a user deletes a production record, THE Demo_Application SHALL restore consumed raw materials to inventory

### Requirement 12: Demo Reset Capability

**User Story:** As a demo administrator, I want to reset all demo data to initial state, so that I can start fresh demonstrations.

#### Acceptance Criteria

1. THE Demo_Application SHALL provide a "Reset Demo Data" button in the admin settings
2. WHEN a user clicks "Reset Demo Data", THE Demo_Application SHALL display a confirmation dialog
3. WHEN the reset is confirmed, THE Demo_Application SHALL clear all data from Local_Storage
4. WHEN the reset is confirmed, THE Demo_Application SHALL reload the Mock_Data_Service with initial demo data
5. WHEN the reset is confirmed, THE Demo_Application SHALL log out the current user
6. WHEN the reset is confirmed, THE Demo_Application SHALL redirect to the login page
7. THE Demo_Application SHALL only display the "Reset Demo Data" button to users with admin role

### Requirement 13: Mock Service Architecture

**User Story:** As a developer, I want a clean mock service architecture, so that the demo application is maintainable and extensible.

#### Acceptance Criteria

1. THE Demo_Application SHALL create a centralized `src/services/mockData/` directory for all mock data files
2. THE Demo_Application SHALL create separate mock data files for suppliers, materials, products, GRNs, production entries, and dispatch records
3. THE Demo_Application SHALL create a `src/services/mockApi.ts` service that provides methods matching the original API_Client interface
4. THE Demo_Application SHALL NOT include mock data directly in React components
5. THE Mock_Data_Service SHALL return Promises to simulate asynchronous API behavior
6. THE Mock_Data_Service SHALL include realistic delays (50-200ms) using setTimeout to simulate network latency
7. THE Demo_Application SHALL implement a storage service `src/services/storageService.ts` to handle all Local_Storage operations
8. THE Demo_Application SHALL use TypeScript interfaces for all mock data structures
9. THE Mock_Data_Service SHALL support filtering, sorting, and pagination operations
10. THE Mock_Data_Service SHALL generate unique IDs for new records using UUID or timestamp-based generation

### Requirement 14: UI Preservation

**User Story:** As a product owner, I want the existing UI completely preserved, so that the demo accurately represents the production application.

#### Acceptance Criteria

1. THE Demo_Application SHALL NOT modify existing component layouts, styles, or CSS classes
2. THE Demo_Application SHALL NOT add new UI components unless required for demo-specific features (reset button)
3. THE Demo_Application SHALL preserve all existing workflows and user interaction patterns
4. THE Demo_Application SHALL preserve all existing navigation menu structure
5. THE Demo_Application SHALL preserve all existing form field layouts
6. THE Demo_Application SHALL preserve all existing table column definitions
7. THE Demo_Application SHALL preserve all existing modal dialogs and their behavior
8. THE Demo_Application SHALL preserve all existing validation messages and error handling UI

### Requirement 15: Performance Requirements

**User Story:** As a demo user, I want the application to respond quickly, so that the demonstration feels smooth and professional.

#### Acceptance Criteria

1. WHEN a user navigates between pages, THE Demo_Application SHALL display the new page within 200ms
2. WHEN a user submits a form, THE Demo_Application SHALL provide visual feedback within 50ms
3. WHEN a user filters or searches data, THE Demo_Application SHALL display results within 300ms
4. THE Demo_Application SHALL support tables with at least 1000 rows without performance degradation
5. THE Demo_Application SHALL render dashboard charts with at least 90 data points within 500ms
6. THE Mock_Data_Service SHALL complete any operation within 200ms
7. THE Demo_Application SHALL NOT block the UI thread during data operations
