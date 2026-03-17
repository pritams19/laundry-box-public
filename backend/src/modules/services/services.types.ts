/**
 * Service entity
 * Represents a type of laundry service (e.g. Wash, Dry Clean, Iron)
 */
export interface Service {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Input payload for creating a new service
 */
export interface CreateServiceInput {
  code: string;
  name: string;
}

/**
 * Input payload for updating an existing service
 */
export interface UpdateServiceInput {
  code?: string;
  name?: string;
  isActive?: boolean;
}
