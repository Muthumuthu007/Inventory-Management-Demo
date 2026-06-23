import { mockApi } from '../services/mockApi';

// Types
export interface ProductionRecord {
    id?: string;
    date: string;
    shift: string;
    machine_id: string;
    operator_name: string;
    product_name: string;
    cycle_time: number;
    planned_qty: number;
    actual_qty: number;
    rejected_qty: number;
    efficiency: number;
    downtime_minutes: number;
    remarks?: string;
    status?: string;
}

import { ProductionResponse } from '../types/index';

// Production API wrappers
export const productionApi = {
    /**
     * Create production record
     * Uses mockApi for demo mode
     */
    create: async (data: Omit<ProductionRecord, 'id'>) => {
        const productionRecord = {
            ...data,
            id: mockApi.generateId('PROD'),
            createdAt: new Date().toISOString(),
        };
        await mockApi.createProductionRecord(productionRecord as any);
        return { data: { message: 'Production record created successfully', status: 'success' } };
    },

    /**
     * Update production record
     * Uses mockApi for demo mode
     */
    update: async (data: ProductionRecord) => {
        if (!data.id) {
            throw new Error('Production ID is required for update');
        }
        await mockApi.updateProduction(data.id, data);
        return { data: { message: 'Production record updated successfully', status: 'success' } };
    },

    /**
     * Alter production record (legacy method, maps to update)
     * Uses mockApi for demo mode
     */
    alter: async (data: any) => {
        if (!data.id) {
            throw new Error('Production ID is required for alter');
        }
        await mockApi.updateProduction(data.id, data);
        return { data: { message: 'Production record altered successfully', status: 'success' } };
    },

    /**
     * Update production details (maps to update)
     * Uses mockApi for demo mode
     */
    updateDetails: async (data: any) => {
        if (!data.id) {
            throw new Error('Production ID is required for update details');
        }
        await mockApi.updateProduction(data.id, data);
        return { data: { message: 'Production details updated successfully', status: 'success' } };
    },

    /**
     * List production records with optional filters
     * Uses mockApi for demo mode
     */
    list: async (username: string, filters?: any) => {
        const startDate = filters?.start_date || filters?.startDate;
        const endDate = filters?.end_date || filters?.endDate;
        const production = await mockApi.getProduction(startDate, endDate);
        return { data: production };
    },

    /**
     * Create production with material consumption
     * Uses mockApi for demo mode
     */
    push: async (data: { product_id: string; quantity: number; username: string; production_cost_per_unit: number }) => {
        const result = await mockApi.createProduction(
            data.product_id,
            data.quantity,
            data.username,
            data.production_cost_per_unit
        );
        return { data: result };
    },

    /**
     * Get daily production records for undo functionality
     * Uses mockApi for demo mode
     */
    getDailyDispatch: async (date: string) => {
        const result = await mockApi.getProductionHistory(date);
        return { data: result };
    },

    /**
     * Undo production - restores consumed materials
     * Uses mockApi for demo mode
     */
    undo: async (data: { push_id: string; username: string }) => {
        const result = await mockApi.undoProduction(data.push_id, data.username);
        return { data: result };
    },

    /**
     * Get daily production report
     * Uses mockApi for demo mode
     * Note: Full report implementation pending in mockApi
     */
    dailyReport: async (date: string) => {
        const production = await mockApi.getProduction(date, date);
        return { data: production };
    },

    /**
     * Get weekly production report
     * Uses mockApi for demo mode
     * Note: Full report implementation pending in mockApi
     */
    weeklyReport: async (startDate: string, endDate: string) => {
        const production = await mockApi.getProduction(startDate, endDate);
        return { data: production };
    },

    /**
     * Get monthly production report
     * Uses mockApi for demo mode
     * Note: Full report implementation pending in mockApi
     */
    monthlyReport: async (month: string) => {
        // Parse month string (e.g., "2024-01") to get start and end dates
        const [year, monthNum] = month.split('-');
        const startDate = `${year}-${monthNum}-01`;
        const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0];
        const production = await mockApi.getProduction(startDate, endDate);
        return { data: production };
    },

    // Admin only endpoints
    /**
     * Delete production record
     * Uses mockApi for demo mode
     */
    delete: async (id: string) => {
        await mockApi.removeProduction(id);
        return { data: { message: 'Production record deleted successfully', status: 'success' } };
    },

    /**
     * Delete push production (maps to removeProduction)
     * Uses mockApi for demo mode
     */
    deletePush: async (id: string) => {
        await mockApi.removeProduction(id);
        return { data: { message: 'Push production deleted successfully', status: 'success' } };
    },

    /**
     * Delete product
     * Uses mockApi for demo mode
     */
    deleteProduct: async (productId: string) => {
        await mockApi.removeProduct(productId);
        return { data: { message: 'Product deleted successfully', status: 'success' } };
    }
};
