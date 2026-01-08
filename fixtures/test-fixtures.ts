import { test as base, expect } from '@playwright/test';
import {
  HomePage,
  LoginPage,
  RegistrationPage,
  ProductsPage,
  ProductDetailPage,
  CartPage,
  CheckoutPage,
} from '../page-objects';
import { UserCredentials, UserRegistrationData } from '../types';
import { generateRegistrationData, generateUniqueEmail } from '../utils/test-data';

/**
 * Extended test fixtures with page objects and common utilities
 */

// Define the fixtures interface
interface TestFixtures {
  homePage: HomePage;
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  testUser: UserRegistrationData;
  uniqueEmail: string;
}

/**
 * Extended test with page object fixtures
 */
export const test = base.extend<TestFixtures>({
  // Page object fixtures
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  registrationPage: async ({ page }, use) => {
    const registrationPage = new RegistrationPage(page);
    await use(registrationPage);
  },

  productsPage: async ({ page }, use) => {
    const productsPage = new ProductsPage(page);
    await use(productsPage);
  },

  productDetailPage: async ({ page }, use) => {
    const productDetailPage = new ProductDetailPage(page);
    await use(productDetailPage);
  },

  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },

  // Test data fixtures
  testUser: async ({}, use) => {
    const userData = generateRegistrationData();
    await use(userData);
  },

  uniqueEmail: async ({}, use) => {
    const email = generateUniqueEmail();
    await use(email);
  },
});

/**
 * Authenticated test fixture - logs in before each test
 * Note: This fixture requires valid credentials. If login fails, the test will fail.
 */
export const authenticatedTest = test.extend<{
  credentials: UserCredentials;
}>({
  credentials: async ({}, use) => {
    // Use environment variables for credentials
    // Tests using this fixture should ensure the user exists
    const credentials: UserCredentials = {
      email: process.env.TEST_USER_EMAIL || 'persistent_test_user@testmail.com',
      password: process.env.TEST_USER_PASSWORD || 'SecurePass123!',
    };
    await use(credentials);
  },

  // Override page fixture to include login
  page: async ({ page, credentials }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    
    await loginPage.login(credentials);
    
    // Explicitly verify login succeeded - fail fast if credentials are invalid
    const loginSucceeded = await page.waitForURL('/', { timeout: 10000 })
      .then(() => true)
      .catch(() => false);
    
    if (!loginSucceeded) {
      // Check if we got an error message
      const errorVisible = await loginPage.loginErrorMessage.isVisible().catch(() => false);
      if (errorVisible) {
        const errorText = await loginPage.getLoginErrorMessage();
        throw new Error(`Login failed: ${errorText}. Ensure TEST_USER_EMAIL and TEST_USER_PASSWORD env vars are set with valid credentials.`);
      }
      throw new Error('Login failed: Navigation to home page did not complete. Check credentials.');
    }
    
    await use(page);
  },
});

/**
 * Test fixture with cleaned up cart before each test
 */
export const cleanCartTest = test.extend({
  page: async ({ page }, use) => {
    // Navigate to cart and clear it before test
    const cartPage = new CartPage(page);
    await cartPage.navigate();
    
    if (!(await cartPage.isCartEmpty())) {
      await cartPage.clearCart();
    }
    
    await use(page);
  },
});

// Re-export expect for convenience
export { expect };

/**
 * Helper to create and use a temporary test user
 */
export async function createTestUser(
  loginPage: LoginPage,
  registrationPage: RegistrationPage
): Promise<UserRegistrationData> {
  const userData = generateRegistrationData();
  
  // Navigate to login/signup
  await loginPage.navigate();
  
  // Start signup process
  await loginPage.startSignupAndVerify(userData.name, userData.email);
  
  // Complete registration
  await registrationPage.completeRegistration(userData);
  await registrationPage.clickContinue();
  
  return userData;
}

/**
 * Helper to login with given credentials
 */
export async function loginUser(
  loginPage: LoginPage,
  credentials: UserCredentials
): Promise<void> {
  await loginPage.navigate();
  await loginPage.loginAndVerify(credentials);
}

/**
 * Helper to add a product to cart and return to products page
 */
export async function addProductAndContinue(
  productsPage: ProductsPage,
  productIndex: number
): Promise<void> {
  await productsPage.addProductToCart(productIndex);
  await productsPage.continueShopping();
}
