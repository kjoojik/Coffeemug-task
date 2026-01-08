import { UserRegistrationData, UserCredentials } from '../types';

/**
 * Generates unique test data for each test run to avoid conflicts
 */

/**
 * Generate a unique identifier based on timestamp and random string
 */
export function generateUniqueId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}_${random}`;
}

/**
 * Generate a unique email address for registration tests
 */
export function generateUniqueEmail(): string {
  return `testuser_${generateUniqueId()}@testmail.com`;
}

/**
 * Generate complete registration data with unique values
 */
export function generateRegistrationData(): UserRegistrationData {
  const uniqueId = generateUniqueId();
  return {
    name: `TestUser_${uniqueId}`,
    email: `testuser_${uniqueId}@testmail.com`,
    password: 'SecurePass123!',
    firstName: 'Test',
    lastName: `User_${uniqueId.substring(0, 6)}`,
    company: 'Test Company Inc',
    address: '123 Test Street',
    address2: 'Suite 456',
    country: 'United States',
    state: 'California',
    city: 'Los Angeles',
    zipcode: '90001',
    mobileNumber: '5551234567',
    title: 'Mr',
    birthDay: '15',
    birthMonth: 'June',
    birthYear: '1990',
  };
}

/**
 * Get credentials for an existing test user
 * Note: This user should be pre-created in the demo environment
 * or created dynamically during test setup
 */
export function getExistingUserCredentials(): UserCredentials {
  return {
    email: process.env.TEST_USER_EMAIL || 'existing_test_user@testmail.com',
    password: process.env.TEST_USER_PASSWORD || 'SecurePass123!',
  };
}

/**
 * Test data for product searches
 */
export const searchTestData = {
  validSearchTerms: ['electronics', 'shirt', 'dress', 'jeans', 'top'],
  invalidSearchTerms: ['xyznonexistent12345'],
  categories: ['Women', 'Men', 'Kids'],
  brands: ['Polo', 'H&M', 'Madame', 'Mast & Harbour', 'Babyhug', 'Allen Solly Junior', 'Kookie Kids', 'Biba'],
};

/**
 * Test data for coupon/discount scenarios
 */
export const couponTestData = {
  // Note: These are example codes - actual valid codes depend on the demo site
  validCodes: [],
  invalidCodes: ['INVALIDCODE123', 'EXPIRED2020', 'FAKECOUPON'],
};

/**
 * Invalid registration data for validation testing
 */
export const invalidRegistrationData = {
  invalidEmails: [
    'notanemail',
    'missing@domain',
    '@nodomain.com',
    'spaces in@email.com',
    '',
  ],
  invalidPasswords: [
    '', // empty password
    'ab', // too short
  ],
  invalidNames: [
    '', // empty name
  ],
};

/**
 * Product data for cart testing
 */
export const cartTestData = {
  quantityUpdates: [1, 2, 5, 10],
  maxQuantity: 100,
  minQuantity: 1,
};
