/**
 * Mock Supplier Data
 * 
 * Provides realistic supplier records for the demo application.
 * These suppliers represent typical foam, fabric, and component suppliers
 * for a mattress manufacturing business.
 */

import type { Supplier } from '@/types/mockData';

/**
 * Mock supplier records
 * 
 * 5 realistic suppliers representing typical mattress manufacturing vendors:
 * - ABC Foam Industries
 * - South India Fabrics
 * - Premium Sleep Components
 * - Elite Mattress Supplies
 * - Comfort Materials Pvt Ltd
 */
export const mockSuppliers: Supplier[] = [
  {
    id: 'SUP001',
    name: 'ABC Foam Industries',
    contact: '+91 98765 43210',
    email: 'sales@abcfoam.com',
    address: '123 Industrial Area, Phase 2, Chennai - 600032',
    gst: '33AAAAA1234A1Z5',
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'SUP002',
    name: 'South India Fabrics',
    contact: '+91 98765 43211',
    email: 'orders@southindiafabrics.com',
    address: '456 Textile Park, Coimbatore - 641001',
    gst: '33BBBBB5678B1Z5',
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'SUP003',
    name: 'Premium Sleep Components',
    contact: '+91 98765 43212',
    email: 'contact@premiumsleep.com',
    address: '789 Manufacturing Zone, Bangalore - 560001',
    gst: '29CCCCC9012C1Z5',
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'SUP004',
    name: 'Elite Mattress Supplies',
    contact: '+91 98765 43213',
    email: 'info@elitemattress.com',
    address: '321 Industrial Estate, Pune - 411001',
    gst: '27DDDDD3456D1Z5',
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'SUP005',
    name: 'Comfort Materials Pvt Ltd',
    contact: '+91 98765 43214',
    email: 'supply@comfortmaterials.in',
    address: '654 Export Zone, Mumbai - 400001',
    gst: '27EEEEE7890E1Z5',
    createdAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin',
  },
];
