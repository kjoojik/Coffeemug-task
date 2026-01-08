import { test, expect, createTestUser } from '../../fixtures/test-fixtures';
import { generateRegistrationData } from '../../utils/test-data';

/**
 * Login and Session Tests
 * 
 * Tests cover:
 * - Login with valid credentials
 * - Login with invalid credentials
 * - Session persistence across page refresh
 * - Logout functionality
 */

test.describe('Login and Session Management', () => {
  // Store credentials for the test user created in setup
  let testUserCredentials: { email: string; password: string };

  test.describe('Login with Valid Credentials', () => {
    test('should login successfully with valid credentials', async ({ 
      loginPage, 
      registrationPage,
      page
    }) => {
      // Create a new user first
      const userData = await createTestUser(loginPage, registrationPage);
      testUserCredentials = { email: userData.email, password: userData.password };
      
      // Logout
      await registrationPage.logout();
      
      // Now login with the created credentials
      await loginPage.login(testUserCredentials);
      
      // Verify successful login - redirected to home
      await page.waitForURL('/');
      
      // Verify logged in state
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
    });

    test('should display username after successful login', async ({ 
      loginPage, 
      registrationPage 
    }) => {
      // Create a new user
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Logout
      await registrationPage.logout();
      
      // Login
      await loginPage.login({ email: userData.email, password: userData.password });
      await loginPage.page.waitForURL('/');
      
      // Verify username is displayed
      const username = await loginPage.getLoggedInUsername();
      expect(username).toBe(userData.name);
    });

    test('should show logout link when logged in', async ({ 
      loginPage, 
      registrationPage 
    }) => {
      const userData = await createTestUser(loginPage, registrationPage);
      await registrationPage.logout();
      
      await loginPage.login({ email: userData.email, password: userData.password });
      await loginPage.page.waitForURL('/');
      
      // Verify logout link is visible
      await expect(loginPage.logoutLink).toBeVisible();
    });
  });

  test.describe('Login with Invalid Credentials', () => {
    test('should show error for incorrect password', async ({ loginPage }) => {
      await loginPage.navigate();
      
      await loginPage.login({
        email: 'valid_email@test.com',
        password: 'wrongpassword123',
      });
      
      // Verify error message
      await expect(loginPage.loginErrorMessage).toBeVisible();
      const errorText = await loginPage.getLoginErrorMessage();
      expect(errorText.toLowerCase()).toContain('incorrect');
    });

    test('should show error for non-existent email', async ({ loginPage }) => {
      await loginPage.navigate();
      
      await loginPage.login({
        email: `nonexistent_${Date.now()}@test.com`,
        password: 'anypassword123',
      });
      
      // Verify error message
      await expect(loginPage.loginErrorMessage).toBeVisible();
    });

    test('should stay on login page after failed login', async ({ 
      loginPage,
      page 
    }) => {
      await loginPage.navigate();
      
      await loginPage.login({
        email: 'invalid@test.com',
        password: 'wrongpassword',
      });
      
      // Should remain on login page
      expect(page.url()).toContain('/login');
    });
  });

  test.describe('Session Persistence', () => {
    test('should maintain session after page refresh', async ({ 
      loginPage, 
      registrationPage,
      page 
    }) => {
      // Create and login as new user
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Verify initial logged in state
      let isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Refresh the page
      await page.reload();
      await loginPage.handleOverlays();
      
      // Verify still logged in after refresh
      isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Verify username persists
      const username = await loginPage.getLoggedInUsername();
      expect(username).toBe(userData.name);
    });

    test('should maintain session when navigating between pages', async ({ 
      loginPage, 
      registrationPage,
      productsPage,
      cartPage 
    }) => {
      // Create and login
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Navigate to products page
      await productsPage.navigate();
      let isLoggedIn = await productsPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Navigate to cart
      await cartPage.navigate();
      isLoggedIn = await cartPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Navigate back to home
      await cartPage.goToHome();
      isLoggedIn = await cartPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Verify username throughout
      const username = await cartPage.getLoggedInUsername();
      expect(username).toBe(userData.name);
    });

    test('should maintain cart contents across session', async ({ 
      loginPage, 
      registrationPage,
      productsPage,
      cartPage,
      page 
    }) => {
      // Create and login
      await createTestUser(loginPage, registrationPage);
      
      // Add a product to cart
      await productsPage.navigate();
      const productInfo = await productsPage.getProductByIndex(0);
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Verify product is in cart
      await cartPage.verifyCartContainsProduct(productInfo.name);
      
      // Refresh page
      await page.reload();
      await cartPage.handleOverlays();
      
      // Verify cart still has the product
      await cartPage.verifyCartContainsProduct(productInfo.name);
    });
  });

  test.describe('Logout Functionality', () => {
    test('should logout successfully', async ({ 
      loginPage, 
      registrationPage,
      page 
    }) => {
      // Create and login
      await createTestUser(loginPage, registrationPage);
      
      // Verify logged in
      let isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Logout
      await loginPage.logout();
      
      // Verify redirected to login page
      expect(page.url()).toContain('/login');
      
      // Verify logged out state
      isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });

    test('should show login/signup link after logout', async ({ 
      loginPage, 
      registrationPage 
    }) => {
      // Create and login
      await createTestUser(loginPage, registrationPage);
      
      // Logout
      await loginPage.logout();
      
      // Verify login/signup link is visible
      await expect(loginPage.loginSignupLink).toBeVisible();
    });

    test('should not show user-specific elements after logout', async ({ 
      loginPage, 
      registrationPage 
    }) => {
      // Create and login
      await createTestUser(loginPage, registrationPage);
      
      // Verify logged in elements are visible
      await expect(loginPage.loggedInUser).toBeVisible();
      await expect(loginPage.logoutLink).toBeVisible();
      
      // Logout
      await loginPage.logout();
      
      // Verify user-specific elements are not visible
      await expect(loginPage.loggedInUser).not.toBeVisible();
      await expect(loginPage.logoutLink).not.toBeVisible();
    });

    test('should require login again after logout', async ({ 
      loginPage, 
      registrationPage,
      page 
    }) => {
      // Create and login
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Logout
      await loginPage.logout();
      
      // Navigate to home
      await page.goto('/');
      await loginPage.handleOverlays();
      
      // Verify not logged in
      const isLoggedIn = await loginPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
      
      // Login again
      await loginPage.navigate();
      await loginPage.login({ email: userData.email, password: userData.password });
      await page.waitForURL('/');
      
      // Verify logged in again
      const nowLoggedIn = await loginPage.isLoggedIn();
      expect(nowLoggedIn).toBeTruthy();
    });
  });

  test.describe('Login Form UI', () => {
    test('should display login form elements', async ({ loginPage }) => {
      await loginPage.navigate();
      
      await expect(loginPage.loginHeader).toBeVisible();
      await expect(loginPage.loginEmailInput).toBeVisible();
      await expect(loginPage.loginPasswordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
    });

    test('should clear form after failed login attempt', async ({ loginPage }) => {
      await loginPage.navigate();
      
      // Enter invalid credentials
      await loginPage.login({
        email: 'invalid@test.com',
        password: 'wrongpass',
      });
      
      // Verify error shown
      await expect(loginPage.loginErrorMessage).toBeVisible();
      
      // Clear form
      await loginPage.clearLoginForm();
      
      // Verify fields are cleared
      const emailValue = await loginPage.loginEmailInput.inputValue();
      const passwordValue = await loginPage.loginPasswordInput.inputValue();
      
      expect(emailValue).toBe('');
      expect(passwordValue).toBe('');
    });
  });
});
