/**
 * Authentication Service - Re-export for backward compatibility
 * 
 * This file re-exports the authService from the services directory
 * to maintain backward compatibility with existing imports.
 * 
 * New code should import from '@/services/authService' directly.
 */

export { authService, default as authServiceDefault } from '../services/authService';
export type { LoginResponse } from '../types/mockData';
