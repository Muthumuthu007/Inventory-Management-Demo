/**
 * Mock Dispatch Data
 * 
 * Provides realistic historical dispatch records for the demo application.
 * Tracks finished goods shipments to customers.
 */

import type { DispatchRecord } from '@/types/mockData';
import { generateId, getDateRange, randomInt, randomChoice } from './utils';

/**
 * Generate historical dispatch records for a specified number of days
 */
function generateHistoricalDispatches(days: number): DispatchRecord[] {
  const dispatches: DispatchRecord[] = [];
  const dates = getDateRange(days);
  
  // Product information
  const products = [
    { id: 'PROD001', name: 'Comfort Plus 6x6' },
    { id: 'PROD002', name: 'Royal Sleep 6x5' },
    { id: 'PROD003', name: 'Premium Orthopedic 6x6' },
    { id: 'PROD004', name: 'Hotel Collection 6x4' },
    { id: 'PROD005', name: 'Luxury Comfort 5x6' },
  ];
  
  // Customer destinations
  const destinations = [
    'Chennai Showroom',
    'Bangalore Retail Store',
    'Mumbai Distribution Center',
    'Pune Warehouse',
    'Hyderabad Outlet',
    'Coimbatore Store',
    'Kolkata Branch',
    'Delhi Showroom',
    'Kochi Retail Center',
    'Vizag Distribution Hub',
  ];
  
  // Vehicle and driver pools
  const vehicles = [
    { number: 'TN01AB1234', driver: 'Ravi Kumar', contact: '+91 98765 11111' },
    { number: 'TN02CD5678', driver: 'Suresh Babu', contact: '+91 98765 22222' },
    { number: 'KA03EF9012', driver: 'Ganesh M', contact: '+91 98765 33333' },
    { number: 'MH04GH3456', driver: 'Prakash Sharma', contact: '+91 98765 44444' },
    { number: 'TN05IJ7890', driver: 'Vijay S', contact: '+91 98765 55555' },
    { number: 'AP06KL2345', driver: 'Krishna Reddy', contact: '+91 98765 66666' },
  ];
  
  let dispatchCounter = 1;
  
  dates.forEach((date, index) => {
    // Generate 1-3 dispatches per day
    const dispatchesPerDay = randomInt(1, 3);
    
    for (let i = 0; i < dispatchesPerDay; i++) {
      const product = randomChoice(products);
      const destination = randomChoice(destinations);
      const vehicle = randomChoice(vehicles);
      
      // Dispatch quantity varies by product
      let quantity: number;
      if (product.id === 'PROD004') { // Hotel Collection dispatches in larger quantities
        quantity = randomInt(80, 150);
      } else if (product.id === 'PROD003') { // Premium dispatches in smaller quantities
        quantity = randomInt(20, 50);
      } else {
        quantity = randomInt(40, 100);
      }
      
      const timestamp = new Date(date);
      timestamp.setHours(randomInt(9, 16), randomInt(0, 59), 0);
      
      dispatches.push({
        id: generateId('DISP'),
        dispatchNumber: `DISP${String(dispatchCounter).padStart(4, '0')}`,
        date,
        productId: product.id,
        productName: product.name,
        quantity,
        destination,
        vehicleNumber: vehicle.number,
        driverName: vehicle.driver,
        driverContact: vehicle.contact,
        dispatchedBy: randomChoice(['admin', 'manager']),
        createdAt: timestamp.toISOString(),
        remarks: quantity > 100 ? 'Bulk order dispatch' : undefined,
      });
      
      dispatchCounter++;
    }
  });
  
  return dispatches;
}

/**
 * Mock dispatch records - 30+ days of historical data
 * Includes realistic dispatch dates, quantities, destinations, and vehicle details
 */
export const mockDispatches: DispatchRecord[] = generateHistoricalDispatches(35);
