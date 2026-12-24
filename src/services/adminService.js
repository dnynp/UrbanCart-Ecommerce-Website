/**
 * Single entry point for the admin panel. In API mode requests go to the
 * Spring Boot `/api/v1/admin/**` endpoints; in demo mode they hit the local
 * browser dataset in `adminDemo.js`. Pages only import from this module.
 */
import { DEMO_MODE } from './runtime'
import * as demoBackend from './adminDemo'
import * as apiBackend from './adminApi'

const backend = DEMO_MODE ? demoBackend : apiBackend

export const ADMIN_DEMO_MODE = DEMO_MODE

export const fetchDashboard = () => backend.fetchDashboard()

export const fetchOrders = (params) => backend.fetchOrders(params)
export const fetchOrder = (id) => backend.fetchOrder(id)
export const updateOrderStatus = (id, payload) => backend.updateOrderStatus(id, payload)

export const fetchProducts = (params) => backend.fetchProducts(params)
export const fetchProduct = (id) => backend.fetchProduct(id)
export const createProduct = (payload) => backend.createProduct(payload)
export const updateProduct = (id, payload) => backend.updateProduct(id, payload)
export const deleteProduct = (id) => backend.deleteProduct(id)

export const fetchInventory = (params) => backend.fetchInventory(params)
export const setInventoryStock = (variantId, quantity) => backend.setInventoryStock(variantId, quantity)

export const fetchCustomers = (params) => backend.fetchCustomers(params)
export const updateCustomerStatus = (id, status) => backend.updateCustomerStatus(id, status)

export const fetchReviews = (params) => backend.fetchReviews(params)
export const moderateReview = (id, status) => backend.moderateReview(id, status)

export const fetchCoupons = () => backend.fetchCoupons()
export const createCoupon = (payload) => backend.createCoupon(payload)
export const updateCoupon = (id, payload) => backend.updateCoupon(id, payload)
export const deleteCoupon = (id) => backend.deleteCoupon(id)

export const fetchCategories = () => backend.fetchCategories()
export const createCategory = (payload) => backend.createCategory(payload)
export const updateCategory = (id, payload) => backend.updateCategory(id, payload)
export const deleteCategory = (id) => backend.deleteCategory(id)

export const fetchBrands = () => backend.fetchBrands()
export const createBrand = (payload) => backend.createBrand(payload)
export const updateBrand = (id, payload) => backend.updateBrand(id, payload)
export const deleteBrand = (id) => backend.deleteBrand(id)
