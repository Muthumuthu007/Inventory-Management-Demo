/**
 * Stock Manager Service
 * 
 * This service manages daily opening and closing stock operations for the
 * Mattress ERP Demo application. It handles date change detection, flag
 * management, and stock data persistence.
 * 
 * Features:
 * - Automatic date change detection
 * - Daily flag management for opening/closing stock
 * - Opening stock save/retrieve operations
 * - Closing stock save/retrieve operations
 * 
 * Usage:
 *   import { stockManager } from '@/services/stockManager';
 *   
 *   // Check and handle date change
 *   if (stockManager.checkDateChange()) {
 *     stockManager.resetDailyFlags();
 *   }
 *   
 *   // Save opening stock
 *   await stockManager.saveOpeningStock(stockData);
 */

import { storageService } from './storageService';
import { StockData } from '../types/mockData';

/**
 * Stock Manager Class
 * Manages daily opening and closing stock operations
 */
class StockManager {
  /**
   * Get today's date in YYYY-MM-DD format
   * @returns Current date string
   */
  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Check if the date has changed from the stored date
   * Compares stored current date with today's date
   * @returns true if date has changed, false otherwise
   */
  checkDateChange(): boolean {
    const storedDate = storageService.getCurrentDate();
    const today = this.getTodayDate();
    return storedDate !== today;
  }

  /**
   * Reset daily flags for opening and closing stock
   * Should be called when a new day begins
   */
  resetDailyFlags(): void {
    storageService.clearOpeningStockFlag();
    storageService.clearClosingStockFlag();
    storageService.setCurrentDate(this.getTodayDate());
  }

  /**
   * Check if opening stock has been saved for today
   * @returns true if opening stock is saved for today
   */
  hasOpeningStock(): boolean {
    return storageService.isOpeningStockSavedToday();
  }

  /**
   * Check if closing stock has been saved for today
   * @returns true if closing stock is saved for today
   */
  hasClosingStock(): boolean {
    return storageService.isClosingStockSavedToday();
  }

  /**
   * Save opening stock data for today
   * Sets the stock data and marks the flag as saved
   * @param data - Stock data to save
   */
  async saveOpeningStock(data: StockData): Promise<void> {
    const today = this.getTodayDate();
    
    // Ensure the date in the data matches today
    const stockData: StockData = {
      ...data,
      date: today,
    };
    
    // Save the opening stock data
    storageService.setOpeningStock(today, stockData);
    
    // Mark opening stock as saved for today
    storageService.markOpeningStockSavedToday();
    
    // Update the current date to ensure consistency
    storageService.setCurrentDate(today);
  }

  /**
   * Save closing stock data for today
   * Sets the stock data and marks the flag as saved
   * @param data - Stock data to save
   */
  async saveClosingStock(data: StockData): Promise<void> {
    const today = this.getTodayDate();
    
    // Ensure the date in the data matches today
    const stockData: StockData = {
      ...data,
      date: today,
    };
    
    // Save the closing stock data
    storageService.setClosingStock(today, stockData);
    
    // Mark closing stock as saved for today
    storageService.markClosingStockSavedToday();
  }

  /**
   * Retrieve opening stock data for a specific date
   * @param date - Date in YYYY-MM-DD format
   * @returns Stock data or null if not found
   */
  getOpeningStock(date: string): StockData | null {
    return storageService.getOpeningStock(date);
  }

  /**
   * Retrieve closing stock data for a specific date
   * @param date - Date in YYYY-MM-DD format
   * @returns Stock data or null if not found
   */
  getClosingStock(date: string): StockData | null {
    return storageService.getClosingStock(date);
  }
}

/**
 * Singleton instance of StockManager
 * Import and use this instance throughout the application
 */
export const stockManager = new StockManager();

/**
 * Export the class for testing purposes
 */
export default StockManager;
