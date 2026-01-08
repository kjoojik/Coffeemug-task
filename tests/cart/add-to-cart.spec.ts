import { test, expect } from '../../fixtures/test-fixtures';

/**
 * Add to Cart Tests
 * 
 * Tests cover:
 * - Adding products from different pages
 * - Verifying cart updates correctly
 * - Adding multiple products
 * - Adding with specific quantities
 */

test.describe('Add to Cart', () => {
  test.beforeEach(async ({ cartPage }) => {
    // Clear cart before each test
    await cartPage.navigate();
    if (!(await cartPage.isCartEmpty())) {
      await cartPage.clearCart();
    }
  });

  test.describe('Add from Products Page', () => {
    test('should add a product to cart from products page', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      // Get product info before adding
      const product = await productsPage.getProductByIndex(0);
      
      // Add product to cart
      await productsPage.addProductToCart(0);
      
      // View cart
      await productsPage.viewCartFromModal();
      
      // Verify product is in cart
      await cartPage.verifyCartContainsProduct(product.name);
    });

    test('should show correct product name in cart', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      const product = await productsPage.getProductByIndex(0);
      
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      const cartItems = await cartPage.getAllItems();
      expect(cartItems.length).toBe(1);
      expect(cartItems[0].name).toBe(product.name);
    });

    test('should show correct product price in cart', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      const product = await productsPage.getProductByIndex(0);
      
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      const cartItems = await cartPage.getAllItems();
      expect(cartItems[0].price).toBe(product.price);
    });

    test('should set quantity to 1 by default', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      const cartItems = await cartPage.getAllItems();
      expect(cartItems[0].quantity).toBe(1);
    });

    test('should add multiple different products', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      // Get product info
      const product1 = await productsPage.getProductByIndex(0);
      const product2 = await productsPage.getProductByIndex(1);
      
      // Add both products
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      await productsPage.addProductToCart(1);
      await productsPage.viewCartFromModal();
      
      // Verify both products are in cart
      await cartPage.verifyCartContainsProduct(product1.name);
      await cartPage.verifyCartContainsProduct(product2.name);
      
      // Verify cart has 2 items
      const itemCount = await cartPage.getItemCount();
      expect(itemCount).toBe(2);
    });
  });

  test.describe('Add from Product Detail Page', () => {
    test('should add product to cart from detail page', async ({ 
      homePage, 
      productDetailPage, 
      cartPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      const productName = await productDetailPage.getProductName();
      
      await productDetailPage.addToCart();
      await productDetailPage.viewCart();
      
      await cartPage.verifyCartContainsProduct(productName);
    });

    test('should add product with custom quantity', async ({ 
      homePage, 
      productDetailPage, 
      cartPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      const quantity = 4;
      await productDetailPage.addToCartWithQuantity(quantity);
      await productDetailPage.viewCart();
      
      const cartItems = await cartPage.getAllItems();
      expect(cartItems[0].quantity).toBe(quantity);
    });

    test('should calculate correct total for custom quantity', async ({ 
      homePage, 
      productDetailPage, 
      cartPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      const pricePerUnit = await productDetailPage.getProductPriceAsNumber();
      const quantity = 3;
      
      await productDetailPage.addToCartWithQuantity(quantity);
      await productDetailPage.viewCart();
      
      const cartItems = await cartPage.getAllItems();
      const totalPrice = parseFloat(cartItems[0].totalPrice.toString().replace(/[^\d.]/g, ''));
      
      const expectedTotal = pricePerUnit * quantity;
      expect(Math.abs(totalPrice - expectedTotal)).toBeLessThan(1);
    });

    test('should continue shopping after adding', async ({ 
      homePage, 
      productDetailPage,
      page 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      await productDetailPage.addToCart();
      await productDetailPage.continueShopping();
      
      // Should still be on product detail page
      expect(page.url()).toContain('product_details');
    });
  });

  test.describe('Add from Home Page', () => {
    test('should add featured product to cart', async ({ 
      homePage, 
      cartPage 
    }) => {
      await homePage.navigate();
      
      const productName = await homePage.getProductName(0);
      
      await homePage.addFeaturedProductToCart(0);
      
      // Wait for modal and click view cart
      const viewCartLink = homePage.page.locator('.modal-body a[href="/view_cart"]');
      await viewCartLink.waitFor({ state: 'visible' });
      await viewCartLink.click();
      
      await cartPage.verifyCartContainsProduct(productName);
    });
  });

  test.describe('Cart Modal Behavior', () => {
    test('should show confirmation modal after adding product', async ({ productsPage }) => {
      await productsPage.navigate();
      
      await productsPage.addProductToCart(0);
      
      // Modal should be visible
      await expect(productsPage.addedModal).toBeVisible();
    });

    test('should have continue shopping button in modal', async ({ productsPage }) => {
      await productsPage.navigate();
      
      await productsPage.addProductToCart(0);
      
      await expect(productsPage.continueShoppingButton).toBeVisible();
    });

    test('should have view cart button in modal', async ({ productsPage }) => {
      await productsPage.navigate();
      
      await productsPage.addProductToCart(0);
      
      await expect(productsPage.viewCartButton).toBeVisible();
    });

    test('should close modal when clicking continue shopping', async ({ productsPage }) => {
      await productsPage.navigate();
      
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      
      // Modal should be hidden
      await expect(productsPage.addedModal).not.toBeVisible();
    });
  });

  test.describe('Cart State Persistence', () => {
    test('should persist cart after page navigation', async ({ 
      productsPage, 
      homePage,
      cartPage 
    }) => {
      await productsPage.navigate();
      
      const product = await productsPage.getProductByIndex(0);
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      
      // Navigate away
      await homePage.navigate();
      
      // Navigate to cart
      await cartPage.navigate();
      
      // Product should still be there
      await cartPage.verifyCartContainsProduct(product.name);
    });

    test('should persist cart after page refresh', async ({ 
      productsPage, 
      cartPage,
      page 
    }) => {
      await productsPage.navigate();
      
      const product = await productsPage.getProductByIndex(0);
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Refresh
      await page.reload();
      await cartPage.handleOverlays();
      
      // Product should still be there
      await cartPage.verifyCartContainsProduct(product.name);
    });
  });

  test.describe('Edge Cases', () => {
    test('should handle adding same product twice', async ({ 
      productsPage, 
      cartPage 
    }) => {
      await productsPage.navigate();
      
      // Add same product twice
      await productsPage.addProductToCart(0);
      await productsPage.continueShopping();
      await productsPage.addProductToCart(0);
      await productsPage.viewCartFromModal();
      
      // Should have 2 separate entries or quantity = 2
      const itemCount = await cartPage.getItemCount();
      expect(itemCount).toBeGreaterThanOrEqual(1);
      
      // Total quantity should be 2
      const items = await cartPage.getAllItems();
      const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
      expect(totalQuantity).toBeGreaterThanOrEqual(2);
    });

    test('should handle large quantity', async ({ 
      homePage, 
      productDetailPage, 
      cartPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Add large quantity
      await productDetailPage.addToCartWithQuantity(99);
      await productDetailPage.viewCart();
      
      const cartItems = await cartPage.getAllItems();
      expect(cartItems[0].quantity).toBe(99);
    });
  });
});
