/**
 * Type definitions for the e-commerce test suite
 */

export interface UserCredentials {
  email: string;
  password: string;
}

export interface UserRegistrationData extends UserCredentials {
  name: string;
  firstName: string;
  lastName: string;
  company?: string;
  address: string;
  address2?: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
  title: 'Mr' | 'Mrs';
  birthDay: string;
  birthMonth: string;
  birthYear: string;
}

export interface Product {
  id?: string;
  name: string;
  price: string | number;
  quantity?: number;
  category?: string;
  brand?: string;
}

export interface CartItem extends Product {
  quantity: number;
  totalPrice: string | number;
}

export interface CartSummary {
  items: CartItem[];
  subtotal: string | number;
  total: string | number;
}

export interface SearchFilters {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  searchQuery?: string;
}

export interface CouponResult {
  success: boolean;
  message: string;
  discount?: string | number;
}

export interface SessionState {
  isLoggedIn: boolean;
  username?: string;
}
