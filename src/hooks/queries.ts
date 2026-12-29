import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Bundle, Category, Offer, Order, OrderStatus, Product, StoreSettings } from '@/types'
import { productsService, type ProductQuery } from '@/services/productsService'
import { categoriesService } from '@/services/categoriesService'
import { bundlesService } from '@/services/bundlesService'
import { offersService } from '@/services/offersService'
import { ordersService } from '@/services/ordersService'
import { settingsService } from '@/services/settingsService'
import { analyticsService } from '@/services/analyticsService'

export const queryKeys = {
  settings: ['settings'] as const,
  categories: ['categories'] as const,
  products: (query: ProductQuery) => ['products', query] as const,
  product: (slug: string) => ['product', slug] as const,
  bundles: (includeInactive: boolean) => ['bundles', includeInactive] as const,
  offers: (includeInactive: boolean) => ['offers', includeInactive] as const,
  orders: ['orders'] as const,
  analytics: ['analytics'] as const,
}

export function useSettings() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: () => settingsService.get(), staleTime: 60_000 })
}

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: () => categoriesService.getAll(), staleTime: 60_000 })
}

export function useProducts(query: ProductQuery = {}) {
  return useQuery({ queryKey: queryKeys.products(query), queryFn: () => productsService.getAll(query) })
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: queryKeys.product(slug),
    queryFn: () => productsService.getBySlug(slug),
    enabled: Boolean(slug),
  })
}

export function useBundles(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.bundles(includeInactive),
    queryFn: () => bundlesService.getAll({ includeInactive }),
  })
}

export function useOffers(includeInactive = false) {
  return useQuery({
    queryKey: queryKeys.offers(includeInactive),
    queryFn: () => offersService.getAll({ includeInactive }),
  })
}

export function useOrders() {
  return useQuery({ queryKey: queryKeys.orders, queryFn: () => ordersService.getAll() })
}

export function useAnalytics() {
  return useQuery({ queryKey: queryKeys.analytics, queryFn: () => analyticsService.getSummary() })
}

export function useCreateProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => productsService.create(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['products'] })
      void client.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useUpdateProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Product> }) => productsService.update(id, patch),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['products'] })
      void client.invalidateQueries({ queryKey: ['product'] })
    },
  })
}

export function useDeleteProduct() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => productsService.remove(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['products'] })
      void client.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useCreateCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => categoriesService.create(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['categories'] }),
  })
}

export function useUpdateCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Category> }) => categoriesService.update(id, patch),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['categories'] }),
  })
}

export function useDeleteCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => categoriesService.remove(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['categories'] })
      void client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export function useSaveBundle() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id?: string
      data: Omit<Bundle, 'id' | 'createdAt' | 'updatedAt' | 'originalTotalPrice'>
    }) => (id ? bundlesService.update(id, data) : bundlesService.create(data)),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['bundles'] })
    },
  })
}

export function useDeleteBundle() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => bundlesService.remove(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['bundles'] }),
  })
}

export function useSaveOffer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: Omit<Offer, 'id' | 'createdAt' | 'updatedAt'> }) =>
      id ? offersService.update(id, data) : offersService.create(data),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['offers'] })
      void client.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export function useDeleteOffer() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => offersService.remove(id),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['offers'] }),
  })
}

export function useUpdateOrderStatus() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => ordersService.updateStatus(id, status),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['orders'] })
      void client.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useCreateOrder() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (input: Omit<Order, 'id' | 'number' | 'createdAt' | 'updatedAt'>) => ordersService.create(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['orders'] })
      void client.invalidateQueries({ queryKey: ['analytics'] })
    },
  })
}

export function useUpdateSettings() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: Partial<StoreSettings>) => settingsService.update(patch),
    onSuccess: () => void client.invalidateQueries({ queryKey: ['settings'] }),
  })
}
