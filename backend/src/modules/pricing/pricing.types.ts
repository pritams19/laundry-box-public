/**
 * Core Pricing entity mapped to price_list table
 */
export interface Price {
  id: string;
  itemId: string;
  serviceId: string;
  price: number;
  isActive: boolean;
  createdAt: Date;
}

/**
 * Payload for creating a new price entry (admin only)
 */
export interface CreatePriceInput {
  itemId: string;
  serviceId: string;
  price: number;
}

/**
 * Payload for updating an existing price entry (admin only)
 */
export interface UpdatePriceInput {
  price: number;
  isActive?: boolean;
}

/**
 * Query input used internally by Orders module
 * to fetch active pricing
 */
export interface GetActivePriceInput {
  itemId: string;
  serviceId: string;
}
