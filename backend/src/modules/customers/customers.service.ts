import { recordAuditLog } from '../audit/audit.service';
import {
  createCustomerRepo,
  findCustomerByIdRepo,
  findCustomerByPhoneRepo,
  listCustomersRepo,
  updateCustomerRepo,
} from './customers.repo';
import { CreateCustomerInput, Customer, UpdateCustomerInput } from './customers.types';
import {
  CustomerAlreadyExistsError,
  CustomerNotFoundError,
  InvalidCustomerInputError,
} from '../../shared/errors/customers.errors';
import { PaginationQuery } from '../../shared/types/pagination.types';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';

/**
 * Create a new customer
 * - Enforces phone uniqueness
 */
export async function createCustomer(
  input: CreateCustomerInput,
  performedBy: string,
  performedByRole: string
): Promise<Customer> {
  if (!input.name || !input.phone) {
    throw new InvalidCustomerInputError();
  }

  const existingCustomer = await findCustomerByPhoneRepo(input.phone);
  if (existingCustomer) {
    throw new CustomerAlreadyExistsError();
  }

  const customer = await createCustomerRepo(input);

  await recordAuditLog({
    entityType: 'customer',
    entityId: customer.id,
    action: 'customer_created',
    beforeState: null,
    afterState: { ...customer },
    performedBy,
    performedByRole,
  });

  return customer;
}

/**
 * Get customer by ID
 */
export async function getCustomerById(
  customerId: string
): Promise<Customer> {
  const customer = await findCustomerByIdRepo(customerId);

  if (!customer) {
    throw new CustomerNotFoundError();
  }

  return customer;
}

/**
 * List customers with pagination
 */
export async function listCustomers(
  query: PaginationQuery
): Promise<{
  data: Customer[];
  meta: ReturnType<typeof buildPaginationMeta>;
}> {
  const { page, limit, offset } = parsePagination(query.page, query.limit);

  const { rows, total } = await listCustomersRepo({
    pagination: { limit, offset },
  });

  return {
    data: rows,
    meta: buildPaginationMeta(page, limit, total),
  };
}

/**
 * Update customer by ID
 * - Enforces phone uniqueness if phone is being updated
 * - Records audit log
 */
export async function updateCustomer(
  customerId: string,
  input: UpdateCustomerInput,
  performedBy: string,
  performedByRole: string
): Promise<Customer> {
  // Get existing customer for audit log
  const existingCustomer = await findCustomerByIdRepo(customerId);

  if (!existingCustomer) {
    throw new CustomerNotFoundError();
  }

  // If phone is being updated, check uniqueness
  if (input.phone && input.phone !== existingCustomer.phone) {
    const customerWithPhone = await findCustomerByPhoneRepo(input.phone);
    if (customerWithPhone && customerWithPhone.id !== customerId) {
      throw new CustomerAlreadyExistsError();
    }
  }

  // Update customer
  const updatedCustomer = await updateCustomerRepo(customerId, input);

  if (!updatedCustomer) {
    throw new CustomerNotFoundError();
  }

  // Record audit log
  await recordAuditLog({
    entityType: 'customer',
    entityId: customerId,
    action: 'customer_updated',
    beforeState: { ...existingCustomer },
    afterState: { ...updatedCustomer },
    performedBy,
    performedByRole,
  });

  return updatedCustomer;
}
