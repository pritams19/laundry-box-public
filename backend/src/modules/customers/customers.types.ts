/**
 * Core Customer entity
 * Mirrors the customers table structure
 */
export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string;
  createdAt: string;
}

/**
 * Payload to create a new customer
 */
export interface CreateCustomerInput {
  name: string;
  phone: string;
  address?: string;
}

/**
 * Payload to update a customer
 */
export interface UpdateCustomerInput {
  name?: string;
  phone?: string;
  address?: string;
}

/**
 * Query params for listing customers (future-safe)
 */
export interface ListCustomersQuery {
  limit?: number;
  offset?: number;
}
