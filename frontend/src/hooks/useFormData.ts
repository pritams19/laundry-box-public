import { useQuery } from '@tanstack/react-query';
import { customersService, Customer } from '@/lib/api/customers.service';
import { itemsService, Item } from '@/lib/api/items.service';
import { servicesService, Service } from '@/lib/api/services.service';
import { pricingService, Pricing } from '@/lib/api/pricing.service';

// Cache configuration
const STALE_TIME = 5 * 60 * 1000; // 5 minutes - data considered fresh
const CACHE_TIME = 30 * 60 * 1000; // 30 minutes - keep in cache

/**
 * Hook to fetch and cache all customers
 * Shared across Orders, Customers, and other pages
 * @param enabled - Whether to fetch data (default: true)
 */
export const useCustomers = (enabled = true) => {
  return useQuery<{ data: Customer[] }>({
    queryKey: ['customers'],
    queryFn: () => customersService.getAll(),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache all items
 * Automatically filters to active items only
 * @param enabled - Whether to fetch data (default: true)
 */
export const useItems = (enabled = true) => {
  return useQuery<Item[]>({
    queryKey: ['items'],
    queryFn: async () => {
      const items = await itemsService.getAll();
      return items.filter(i => i.isActive);
    },
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache ALL items (including inactive)
 * Used for admin management pages where inactive items need to be visible
 * @param enabled - Whether to fetch data (default: true)
 */
export const useAllItems = (enabled = true) => {
  return useQuery<Item[]>({
    queryKey: ['items', 'all'],
    queryFn: () => itemsService.getAll(),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache all services
 * Automatically filters to active services only
 * @param enabled - Whether to fetch data (default: true)
 */
export const useServices = (enabled = true) => {
  return useQuery<Service[]>({
    queryKey: ['services'],
    queryFn: async () => {
      const services = await servicesService.getAll();
      return services.filter(s => s.isActive);
    },
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache ALL services (including inactive)
 * Used for admin management pages where inactive services need to be visible
 * @param enabled - Whether to fetch data (default: true)
 */
export const useAllServices = (enabled = true) => {
  return useQuery<Service[]>({
    queryKey: ['services', 'all'],
    queryFn: () => servicesService.getAll(),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache all pricing entries
 * Automatically filters to active pricing only
 * @param enabled - Whether to fetch data (default: true)
 */
export const usePricing = (enabled = true) => {
  return useQuery<Pricing[]>({
    queryKey: ['pricing'],
    queryFn: async () => {
      const pricing = await pricingService.getAll();
      return pricing.filter(p => p.isActive);
    },
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Hook to fetch and cache ALL pricing entries (including inactive)
 * Used for admin management pages where inactive pricing need to be visible
 * @param enabled - Whether to fetch data (default: true)
 */
export const useAllPricing = (enabled = true) => {
  return useQuery<Pricing[]>({
    queryKey: ['pricing', 'all'],
    queryFn: () => pricingService.getAll(),
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    enabled,
  });
};

/**
 * Combined hook to fetch all form data at once
 * Useful when you need all data simultaneously (e.g., create order dialog)
 * @param enabled - Whether to fetch data (default: true)
 */
export const useFormData = (enabled = true) => {
  const customers = useCustomers(enabled);
  const items = useItems(enabled);
  const services = useServices(enabled);
  const pricing = usePricing(enabled);

  return {
    customers: customers.data?.data || [],
    items: items.data || [],
    services: services.data || [],
    pricing: pricing.data || [],
    isLoading: customers.isLoading || items.isLoading || services.isLoading || pricing.isLoading,
    isError: customers.isError || items.isError || services.isError || pricing.isError,
    error: customers.error || items.error || services.error || pricing.error,
  };
};
