import { db } from '../../config/db';
import { Service, CreateServiceInput, UpdateServiceInput } from './services.types';

/**
 * Create a new service
 */
export const createService = async (
  input: CreateServiceInput
): Promise<Service> => {
  const result = await db.query(
    `
    INSERT INTO service_catalog (id, code, name, is_active, created_at)
    VALUES (gen_random_uuid(), $1, $2, true, NOW())
    RETURNING id, code, name, is_active, created_at
    `,
    [input.code, input.name]
  );

  const row = result.rows[0];

  return {
    id: row.id,
    code: row.code,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * List all services
 */
export const listServices = async (): Promise<Service[]> => {
  const result = await db.query(
    `
    SELECT id, code, name, is_active, created_at
    FROM service_catalog
    ORDER BY name ASC
    `
  );

  return result.rows.map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  }));
};

/**
 * Get service by ID
 */
export const getServiceById = async (
  serviceId: string
): Promise<Service | null> => {
  const result = await db.query(
    `
    SELECT id, code, name, is_active, created_at
    FROM service_catalog
    WHERE id = $1
    `,
    [serviceId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    code: row.code,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * Update service (partial update)
 */
export const updateService = async (
  serviceId: string,
  input: UpdateServiceInput
): Promise<Service | null> => {
  const fields: string[] = [];
  const values: any[] = [];
  let index = 1;

  if (input.code !== undefined) {
    fields.push(`code = $${index++}`);
    values.push(input.code);
  }

  if (input.name !== undefined) {
    fields.push(`name = $${index++}`);
    values.push(input.name);
  }

  if (input.isActive !== undefined) {
    fields.push(`is_active = $${index++}`);
    values.push(input.isActive);
  }

  if (fields.length === 0) {
    return null;
  }

  values.push(serviceId);

  const result = await db.query(
    `
    UPDATE service_catalog
    SET ${fields.join(', ')}
    WHERE id = $${index}
    RETURNING id, code, name, is_active, created_at
    `,
    values
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    code: row.code,
    name: row.name,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
};

/**
 * Soft delete service (set is_active = false)
 */
export const deleteService = async (serviceId: string): Promise<boolean> => {
  const result = await db.query(
    `
    UPDATE service_catalog
    SET is_active = false
    WHERE id = $1
    `,
    [serviceId]
  );

  return result.rowCount === 1;
};
