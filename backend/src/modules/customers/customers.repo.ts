import { v4 as uuidv4 } from 'uuid';
import { db } from '../../config/db';
import { Customer, CreateCustomerInput, UpdateCustomerInput } from './customers.types';

/**
 * Create a new customer
 */
export async function createCustomerRepo(
  input: CreateCustomerInput
): Promise<Customer> {
  const client = await db.getClient();

  try {
    const id = uuidv4();
    const createdAt = new Date().toISOString();

    const query = `
      INSERT INTO customers (
        id,
        name,
        phone,
        address,
        created_at
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING
        id,
        name,
        phone,
        address,
        created_at AS "createdAt"
    `;

    const result = await client.query(query, [
      id,
      input.name,
      input.phone,
      input.address || null,
      createdAt,
    ]);

    return result.rows[0];
  } finally {
    client.release();
  }
}

/**
 * Find customer by ID
 */
export async function findCustomerByIdRepo(
  customerId: string
): Promise<Customer | null> {
  const query = `
    SELECT
      id,
      name,
      phone,
      address,
      created_at AS "createdAt"
    FROM customers
    WHERE id = $1
  `;

  const result = await db.query(query, [customerId]);
  return result.rows[0] ?? null;
}

/**
 * Find customer by phone (used for uniqueness checks)
 */
export async function findCustomerByPhoneRepo(
  phone: string
): Promise<Customer | null> {
  const query = `
    SELECT
      id,
      name,
      phone,
      address,
      created_at AS "createdAt"
    FROM customers
    WHERE phone = $1
  `;

  const result = await db.query(query, [phone]);
  return result.rows[0] ?? null;
}

/**
 * List customers (ordered by creation date)
 */
export async function listCustomersRepo(params: {
  pagination: {
    limit: number;
    offset: number;
  };
}): Promise<{ rows: Customer[]; total: number }> {
  const { limit, offset } = params.pagination;

  const dataQuery = `
    SELECT
      id,
      name,
      phone,
      address,
      created_at AS "createdAt"
    FROM customers
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2
  `;

  const countQuery = `
    SELECT COUNT(*)::int AS total
    FROM customers
  `;

  const [dataResult, countResult] = await Promise.all([
    db.query(dataQuery, [limit, offset]),
    db.query(countQuery),
  ]);

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total,
  };
}

/**
 * Update customer by ID
 */
export async function updateCustomerRepo(
  customerId: string,
  input: UpdateCustomerInput
): Promise<Customer | null> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  if (input.name !== undefined) {
    fields.push(`name = $${paramIndex++}`);
    values.push(input.name);
  }

  if (input.phone !== undefined) {
    fields.push(`phone = $${paramIndex++}`);
    values.push(input.phone);
  }

  if (input.address !== undefined) {
    fields.push(`address = $${paramIndex++}`);
    values.push(input.address || null);
  }

  if (fields.length === 0) {
    // No fields to update, return existing customer
    return findCustomerByIdRepo(customerId);
  }

  values.push(customerId);

  const query = `
    UPDATE customers
    SET ${fields.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING
      id,
      name,
      phone,
      address,
      created_at AS "createdAt"
  `;

  const result = await db.query(query, values);
  return result.rows[0] ?? null;
}
