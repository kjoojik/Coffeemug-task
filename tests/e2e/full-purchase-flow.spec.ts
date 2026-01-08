import { test, expect, createTestUser } from '../../fixtures/test-fixtures';

/**
 * End-to-End Purchase Flow Tests
 * 
 * These tests validate complete user journeys from start to finish,
 * combining multiple features into realistic scenarios.
 */

test.describe('Full Purchase Flow', () => {
  test.describe('Guest to Registered User Flow', () => {
    test('complete flow: register, browse, add to cart, checkout', async ({
      loginPage,
      registrationPage,
      homePage,
      productsPage,
      productDetailPage,
      cartPage,
      checkoutPage,
      testUser,
    }) => {
      // Step 1: Register a new user
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      await registrationPage.completeRegistration(testUser);
      await registrationPage.clickContinue();
      
      // Verify logged in
      const isLoggedIn = await homePage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Step 2: Browse products
      await productsPage.navigate();
      await productsPage.verifyProductsPageDisplayed();
      
      // Step 3: Search for products
      await productsPage.searchAndVerify('shirt');
      const productCount = await productsPage.getProductCount();
      expect(productCount).toBeGreaterThan(0);
      
      // Step 4: View product details
      await productsPage.viewProductDetails(0);
      await productDetailPage.verifyProductDetailPageDisplayed();
      
      const productName = await productDetailPage.getProductName();
      
      // Step 5: Add to cart with quantity
      await productDetailPage.addToCartWithQuantity(2);
      await productDetailPage.viewCart();
      
      // Step 6: Verify cart
      await cartPage.verifyCartContainsProduct(productName);
      await cartPage.verifyItemQuantity(productName, 2);
      
      // Step 7: Proceed to checkout
      await cartPage.proceedToCheckout();
      
      // Step 8: Verify checkout page
      await checkoutPage.verifyCheckoutPageDisplayed();
      await checkoutPage.verifyDeliveryAddressName(testUser.firstName);
      
      // Step 9: Add comment and place order
      await checkoutPage.addComment('Please handle with care');
      await checkoutPage.placeOrder();
      
      // Step 10: Complete payment
      await checkoutPage.verifyPaymentPageDisplayed();
      await checkoutPage.completePayment();
      
      // Step 11: Verify order confirmation
      await checkoutPage.verifyOrderPlaced();
    });
  });

  test.describe('Returning User Flow', () => {
    test('complete flow: login, browse category, add to cart, checkout', async ({
      loginPage,
      registrationPage,
      homePage,
      productsPage,
      cartPage,
      checkoutPage,
    }) => {
      // Create user first
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Logout
      await homePage.logout();
      
      // Step 1: Login
      await loginPage.navigate();
      await loginPage.login({ email: userData.email, password: userData.password });
      await loginPage.page.waitForURL('/');
      
      // Verify logged in
      expect(await homePage.isLoggedIn()).toBeTruthy();
      
      // Step 2: Browse by category
      await homePage.expandCategory('Women');
      await homePage.selectSubcategory('Dress');
      
      // Step 3: Add product to cart
      const productCount = await productsPage.getProductCount();
      expect(productCount).toBeGreaterThan(0);
      
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Step 4: Verify cart and proceed
      const itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(1);
      
      await cartPage.proceedToCheckout();
      
      // Step 5: Complete checkout
      await checkoutPage.verifyCheckoutPageDisplayed();
      await checkoutPage.placeOrder();
      await checkoutPage.completePayment();
      
      // Step 6: Verify success
      await checkoutPage.verifyOrderPlaced();
    });
  });

  test.describe('Multi-Product Purchase Flow', () => {
    test('add multiple products from different categories', async ({
      loginPage,
      registrationPage,
      homePage,
      productsPage,
      cartPage,
      checkoutPage,
    }) => {
      // Register and login
      await createTestUser(loginPage, registrationPage);
      
      // Clear cart
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Add product from Women category
      await homePage.navigate();
      await homePage.expandCategory('Women');
      await homePage.selectSubcategory('Tops');
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      
      // Add product from Men category
      await productsPage.expandCategory('Men');
      await productsPage.selectSubcategory('Tshirts');
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      
      // Verify cart has 2 items
      await cartPage.navigate();
      const itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(2);
      
      // Complete purchase
      await cartPage.proceedToCheckout();
      await checkoutPage.placeOrder();
      await checkoutPage.completePayment();
      await checkoutPage.verifyOrderPlaced();
    });
  });

  test.describe('Cart Modification Before Checkout', () => {
    test('modify cart quantities and remove items before checkout', async ({
      loginPage,
      registrationPage,
      homePage,
      productsPage,
      productDetailPage,
      cartPage,
      checkoutPage,
    }) => {
      // Setup: Register user
      await createTestUser(loginPage, registrationPage);
      
      // Clear cart
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Add multiple products
      await productsPage.navigate();
      await productsPage.addMultipleProductsToCart([0, 1, 2]);
      await productsPage.viewCartFromModal();
      
      // Verify 3 items in cart
      let itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(3);
      
      // Remove one item
      await cartPage.removeItem(1);
      await cartPage.waitForCartUpdate();
      
      // Verify 2 items remaining
      itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(2);
      
      // Verify totals are correct
      await cartPage.verifyTotalCalculation();
      
      // Proceed to checkout
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPageDisplayed();
      
      // Complete order
      await checkoutPage.placeOrder();
      await checkoutPage.completePayment();
      await checkoutPage.verifyOrderPlaced();
    });
  });

  test.describe('Search to Purchase Flow', () => {
    test('search for product, filter results, and purchase', async ({
      loginPage,
      registrationPage,
      productsPage,
      productDetailPage,
      cartPage,
      checkoutPage,
    }) => {
      // Register user
      await createTestUser(loginPage, registrationPage);
      
      // Clear cart
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Search for products
      await productsPage.navigate();
      await productsPage.searchAndVerify('top');
      
      // Get a product
      const product = await productsPage.getProductByIndex(0);
      
      // View details
      await productsPage.viewProductDetails(0);
      await productDetailPage.verifyProductDetailPageDisplayed();
      
      // Add to cart
      await productDetailPage.addToCart();
      await productDetailPage.viewCart();
      
      // Verify and checkout
      await cartPage.verifyCartContainsProduct(product.name);
      await cartPage.proceedToCheckout();
      await checkoutPage.placeOrder();
      await checkoutPage.completePayment();
      await checkoutPage.verifyOrderPlaced();
    });
  });

  test.describe('Session Persistence During Checkout', () => {
    test('should maintain session through entire checkout process', async ({
      loginPage,
      registrationPage,
      productsPage,
      cartPage,
      checkoutPage,
      page,
    }) => {
      // Register user
      const userData = await createTestUser(loginPage, registrationPage);
      
      // Clear cart
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Add product
      await productsPage.navigate();
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Verify logged in
      expect(await cartPage.isLoggedIn()).toBeTruthy();
      
      // Refresh and verify still logged in
      await page.reload();
      await cartPage.handleOverlays();
      expect(await cartPage.isLoggedIn()).toBeTruthy();
      
      // Proceed to checkout
      await cartPage.proceedToCheckout();
      
      // Verify still logged in on checkout
      expect(await checkoutPage.isLoggedIn()).toBeTruthy();
      
      // Verify user info in address
      await checkoutPage.verifyDeliveryAddressName(userData.firstName);
    });
  });

  test.describe('Error Recovery Scenarios', () => {
    test('should handle navigation back from checkout', async ({
      loginPage,
      registrationPage,
      productsPage,
      cartPage,
      checkoutPage,
      page,
    }) => {
      // Setup
      await createTestUser(loginPage, registrationPage);
      
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Add product and go to checkout
      await productsPage.navigate();
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      await cartPage.proceedToCheckout();
      
      // Go back to cart
      await page.goBack();
      await cartPage.handleOverlays();
      
      // Cart should still have the item
      const itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(1);
      
      // Should be able to proceed again
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPageDisplayed();
    });

    test('should handle page refresh during checkout', async ({
      loginPage,
      registrationPage,
      productsPage,
      cartPage,
      checkoutPage,
      page,
    }) => {
      // Setup
      await createTestUser(loginPage, registrationPage);
      
      await cartPage.navigate();
      if (!(await cartPage.isCartEmpty())) {
        await cartPage.clearCart();
      }
      
      // Add product
      await productsPage.navigate();
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Go to checkout
      await cartPage.proceedToCheckout();
      await checkoutPage.verifyCheckoutPageDisplayed();
      
      // Refresh
      await page.reload();
      await checkoutPage.handleOverlays();
      
      // Should still be on checkout with data
      await checkoutPage.verifyCheckoutPageDisplayed();
    });
  });
});
