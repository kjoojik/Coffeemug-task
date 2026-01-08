import { test, expect } from '../../fixtures/test-fixtures';
import { extractPrice } from '../../utils/helpers';

/**
 * Cart Mutations Tests
 * 
 * Tests cover:
 * - Removing items from cart
 * - Verifying totals update correctly
 * - Clearing entire cart
 */

test.describe('Cart Mutations', () => {
  test.beforeEach(async ({ productsPage, cartPage }) => {
    // Clear cart and add some items before each test
    await cartPage.navigate();
    if (!(await cartPage.isCartEmpty())) {
      await cartPage.clearCart();
    }
    
    // Add 2 products to cart
    await productsPage.navigate();
    await productsPage.addProductToCart(0);
    await productsPage.continueShopping();
    await productsPage.addProductToCart(1);
    await productsPage.continueShopping();
  });

  test.describe('Remove Item', () => {
    test('should remove an item from cart', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Get initial item count
      const initialCount = await cartPage.getItemCount();
      expect(initialCount).toBe(2);
      
      // Remove first item
      await cartPage.removeItem(0);
      
      // Wait for cart to update
      await cartPage.waitForCartUpdate();
      
      // Verify item was removed
      const newCount = await cartPage.getItemCount();
      expect(newCount).toBe(initialCount - 1);
    });

    test('should remove specific item by name', async ({ productsPage, cartPage }) => {
      // Get product names
      await productsPage.navigate();
      const product1 = await productsPage.getProductByIndex(0);
      
      await cartPage.navigate();
      
      // Remove first product
      await cartPage.removeItemByName(product1.name);
      await cartPage.waitForCartUpdate();
      
      // Verify product is no longer in cart
      const item = await cartPage.getItemByName(product1.name);
      expect(item).toBeNull();
    });

    test('should update totals after removing item', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Get initial total
      const initialTotal = await cartPage.calculateTotal();
      
      // Get first item total
      const firstItem = await cartPage.getItemByIndex(0);
      const firstItemTotal = extractPrice(firstItem.totalPrice.toString());
      
      // Remove first item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Get new total
      const newTotal = await cartPage.calculateTotal();
      
      // New total should be initial - removed item
      const expectedTotal = initialTotal - firstItemTotal;
      expect(Math.abs(newTotal - expectedTotal)).toBeLessThan(1);
    });

    test('should show empty cart after removing all items', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Remove all items
      await cartPage.clearCart();
      
      // Cart should be empty
      const isEmpty = await cartPage.isCartEmpty();
      expect(isEmpty).toBeTruthy();
    });

    test('should handle removing last item', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Remove first item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Remove second item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Cart should be empty
      const isEmpty = await cartPage.isCartEmpty();
      expect(isEmpty).toBeTruthy();
    });
  });

  test.describe('Total Calculations', () => {
    test('should calculate correct total for single item', async ({ 
      cartPage, 
      homePage, 
      productDetailPage 
    }) => {
      // Clear cart first
      await cartPage.navigate();
      await cartPage.clearCart();
      
      // Add single product with quantity > 1
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      const unitPrice = await productDetailPage.getProductPriceAsNumber();
      const quantity = 3;
      
      await productDetailPage.addToCartWithQuantity(quantity);
      await productDetailPage.viewCart();
      
      // Get cart item
      const items = await cartPage.getAllItems();
      const itemTotal = extractPrice(items[0].totalPrice.toString());
      
      // Verify calculation
      const expectedTotal = unitPrice * quantity;
      expect(Math.abs(itemTotal - expectedTotal)).toBeLessThan(1);
    });

    test('should calculate correct total for multiple items', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Verify total calculation
      await cartPage.verifyTotalCalculation();
    });

    test('should recalculate total after item removal', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Get second item info before removing first
      const secondItem = await cartPage.getItemByIndex(1);
      const expectedTotal = extractPrice(secondItem.totalPrice.toString());
      
      // Remove first item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Verify remaining total equals second item's total
      const newTotal = await cartPage.calculateTotal();
      expect(Math.abs(newTotal - expectedTotal)).toBeLessThan(1);
    });
  });

  test.describe('Cart UI Updates', () => {
    test('should update UI immediately after removal', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Get initial state
      const initialItems = await cartPage.getAllItems();
      const firstItemName = initialItems[0].name;
      
      // Remove item
      await cartPage.removeItemByName(firstItemName);
      
      // UI should update without refresh
      await cartPage.page.waitForTimeout(1000);
      
      const currentItems = await cartPage.getAllItems();
      const names = currentItems.map(item => item.name);
      
      expect(names).not.toContain(firstItemName);
    });

    test('should maintain cart structure after mutations', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Remove one item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Cart should still be functional
      const items = await cartPage.getAllItems();
      
      // Each remaining item should have valid data
      for (const item of items) {
        expect(item.name.length).toBeGreaterThan(0);
        expect(item.quantity).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Cart State After Mutations', () => {
    test('should persist removals after page refresh', async ({ cartPage, page }) => {
      await cartPage.navigate();
      
      // Get first item name
      const firstItem = await cartPage.getItemByIndex(0);
      const removedItemName = firstItem.name;
      
      // Remove item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Refresh page
      await page.reload();
      await cartPage.handleOverlays();
      
      // Item should still be removed
      const item = await cartPage.getItemByName(removedItemName);
      expect(item).toBeNull();
    });

    test('should persist empty cart state after clearing', async ({ cartPage, page }) => {
      await cartPage.navigate();
      
      // Clear cart
      await cartPage.clearCart();
      
      // Refresh page
      await page.reload();
      await cartPage.handleOverlays();
      
      // Cart should still be empty
      const isEmpty = await cartPage.isCartEmpty();
      expect(isEmpty).toBeTruthy();
    });
  });

  test.describe('Sequential Mutations', () => {
    test('should handle multiple sequential removals', async ({ cartPage }) => {
      await cartPage.navigate();
      
      const initialCount = await cartPage.getItemCount();
      
      // Remove items one by one
      for (let i = initialCount; i > 0; i--) {
        const currentCount = await cartPage.getItemCount();
        expect(currentCount).toBe(i);
        
        await cartPage.removeItem(0);
        await cartPage.waitForCartUpdate();
      }
      
      // Cart should be empty
      const isEmpty = await cartPage.isCartEmpty();
      expect(isEmpty).toBeTruthy();
    });

    test('should handle add after remove', async ({ 
      cartPage, 
      productsPage 
    }) => {
      await cartPage.navigate();
      
      // Remove an item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      const countAfterRemove = await cartPage.getItemCount();
      
      // Add a new product
      await productsPage.navigate();
      await productsPage.addProductToCart(2);
      await productsPage.viewCartFromModal();
      
      // Count should be countAfterRemove + 1
      const finalCount = await cartPage.getItemCount();
      expect(finalCount).toBe(countAfterRemove + 1);
    });
  });

  test.describe('Edge Cases', () => {
    test('should handle removing from single-item cart', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Remove items until one left
      while ((await cartPage.getItemCount()) > 1) {
        await cartPage.removeItem(0);
        await cartPage.waitForCartUpdate();
      }
      
      // Remove last item
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      // Cart should be empty
      const isEmpty = await cartPage.isCartEmpty();
      expect(isEmpty).toBeTruthy();
    });

    test('should correctly display item count after mutations', async ({ cartPage }) => {
      await cartPage.navigate();
      
      // Initial count should be 2
      let count = await cartPage.getItemCount();
      expect(count).toBe(2);
      
      // Remove one
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      count = await cartPage.getItemCount();
      expect(count).toBe(1);
      
      // Remove another
      await cartPage.removeItem(0);
      await cartPage.waitForCartUpdate();
      
      count = await cartPage.getItemCount();
      expect(count).toBe(0);
    });
  });
});
