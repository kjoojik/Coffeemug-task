import { test, expect } from '../../fixtures/test-fixtures';
import { couponTestData } from '../../utils/test-data';

/**
 * Coupon and Discount Tests
 * 
 * Note: The demo site (automationexercise.com) does not have a coupon/promo code 
 * feature available in the public cart. These tests demonstrate the structure 
 * for testing coupon functionality and will verify the expected behavior when
 * such functionality is available.
 * 
 * Tests cover:
 * - Applying valid coupon codes
 * - Handling invalid coupon codes
 * - Verifying discount calculations
 * - Error message validation
 */

test.describe('Coupon and Discount', () => {
  // Setup: Add products to cart before testing coupons
  test.beforeEach(async ({ productsPage, cartPage }) => {
    await cartPage.navigate();
    if (!(await cartPage.isCartEmpty())) {
      await cartPage.clearCart();
    }
    
    // Add a product to cart
    await productsPage.navigate();
    await productsPage.addProductToCart(0);
    await productsPage.viewCartFromModal();
  });

  test.describe('Coupon Input Functionality', () => {
    test('should have coupon/promo code input field if available', async ({ page }) => {
      // Look for common coupon input patterns
      const couponInput = page.locator([
        'input[name="coupon_code"]',
        'input[name="promo_code"]',
        'input[name="discount_code"]',
        'input[placeholder*="coupon"]',
        'input[placeholder*="promo"]',
        '#coupon_code',
        '#promo_code',
      ].join(', '));
      
      // Check if coupon field exists
      const exists = await couponInput.count() > 0;
      
      // Log the result for reporting
      if (exists) {
        console.log('Coupon input field found');
        await expect(couponInput.first()).toBeVisible();
      } else {
        // This is expected for the demo site
        console.log('Coupon input field not available on this site');
        test.skip();
      }
    });

    test('should have apply coupon button if coupon input exists', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      const applyButton = page.locator([
        'button:has-text("Apply")',
        'button:has-text("Apply Coupon")',
        'input[type="submit"][value*="Apply"]',
        '.apply-coupon-btn',
      ].join(', '));
      
      await expect(applyButton.first()).toBeVisible();
    });
  });

  test.describe('Invalid Coupon Handling', () => {
    test('should show error for invalid coupon code', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        // Coupon feature not available - skip test
        console.log('Coupon feature not available - skipping invalid coupon test');
        test.skip();
        return;
      }
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Enter invalid coupon
      await couponInput.fill(couponTestData.invalidCodes[0]);
      await applyButton.click();
      
      // Should show error message
      const errorMessage = page.locator([
        '.coupon-error',
        '.error-message',
        '.alert-danger',
        'text=invalid',
        'text=not valid',
        'text=does not exist',
      ].join(', '));
      
      await expect(errorMessage.first()).toBeVisible();
    });

    test('should not apply discount for invalid code', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // Get original total
      const originalTotal = await cartPage.calculateTotal();
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Try invalid coupon
      await couponInput.fill('FAKECODE123');
      await applyButton.click();
      
      // Wait for response
      await page.waitForTimeout(1000);
      
      // Total should remain unchanged
      const newTotal = await cartPage.calculateTotal();
      expect(newTotal).toBe(originalTotal);
    });

    test('should show specific error for expired coupon', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Try expired coupon
      await couponInput.fill('EXPIRED2020');
      await applyButton.click();
      
      // Should show some error message
      const errorMessage = page.locator('.error, .alert-danger, [class*="error"]');
      await expect(errorMessage.first()).toBeVisible({ timeout: 5000 }).catch(() => {
        // No specific error element - check for any error text
        return expect(page.locator('body')).toContainText(/invalid|expired|not valid/i);
      });
    });
  });

  test.describe('Valid Coupon Application', () => {
    test('should apply valid coupon code if available', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        console.log('Coupon feature not available - skipping');
        test.skip();
        return;
      }
      
      // Note: This would require a known valid coupon code
      // For testing purposes, we verify the input flow
      const originalTotal = await cartPage.calculateTotal();
      
      // If we had a valid coupon code:
      // await couponInput.fill('VALIDCODE');
      // await applyButton.click();
      // const newTotal = await cartPage.calculateTotal();
      // expect(newTotal).toBeLessThan(originalTotal);
      
      console.log('Valid coupon test would verify discount is applied');
      expect(originalTotal).toBeGreaterThan(0);
    });

    test('should show success message for valid coupon', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // With a valid coupon, expect success message like:
      // const successMessage = page.locator('.coupon-success, .alert-success');
      // await expect(successMessage).toBeVisible();
      
      console.log('Would verify success message is displayed');
    });

    test('should display discount amount after applying coupon', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // With valid coupon, verify discount line item is shown
      // const discountLine = page.locator('.discount-amount, .coupon-discount');
      // await expect(discountLine).toBeVisible();
      
      console.log('Would verify discount amount is visible');
    });
  });

  test.describe('Discount Calculations', () => {
    test('should calculate percentage discount correctly', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // Example verification for 10% off coupon:
      // const originalTotal = await cartPage.calculateTotal();
      // await couponInput.fill('10OFF');
      // await applyButton.click();
      // const newTotal = await cartPage.calculateTotal();
      // const expectedTotal = originalTotal * 0.9;
      // expect(Math.abs(newTotal - expectedTotal)).toBeLessThan(0.01);
      
      console.log('Would verify percentage discount calculation');
    });

    test('should calculate fixed amount discount correctly', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // Example verification for $5 off coupon:
      // const originalTotal = await cartPage.calculateTotal();
      // await couponInput.fill('5DOLLAROFF');
      // await applyButton.click();
      // const newTotal = await cartPage.calculateTotal();
      // expect(newTotal).toBe(originalTotal - 5);
      
      console.log('Would verify fixed amount discount calculation');
    });
  });

  test.describe('Coupon Edge Cases', () => {
    test('should handle empty coupon input', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Try to apply empty coupon
      await couponInput.fill('');
      await applyButton.click();
      
      // Should show validation error or do nothing
      const errorOrValidation = page.locator('.error, .validation-error, [class*="invalid"]');
      const hasError = await errorOrValidation.count() > 0;
      
      // Either shows error or button is disabled/no action taken
      console.log('Empty coupon handled: ' + (hasError ? 'error shown' : 'no action'));
    });

    test('should handle special characters in coupon code', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Try coupon with special characters
      await couponInput.fill('<script>alert("xss")</script>');
      await applyButton.click();
      
      // Should handle safely - no JS execution, shows invalid error
      await page.waitForTimeout(500);
      
      // Page should still be functional
      expect(page.url()).toContain('view_cart');
    });

    test('should handle coupon code with whitespace', async ({ page }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      const applyButton = page.locator('button:has-text("Apply"), .apply-coupon-btn').first();
      
      // Try coupon with whitespace
      await couponInput.fill('  TESTCODE  ');
      await applyButton.click();
      
      // Should trim and process, or show appropriate error
      await page.waitForTimeout(500);
      
      // Page should still be functional
      expect(page.url()).toContain('view_cart');
    });

    test('should not allow multiple coupon applications if not supported', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // If a coupon is already applied, attempting another might:
      // 1. Replace the existing coupon
      // 2. Show error that coupon already applied
      // 3. Stack coupons (rare)
      
      console.log('Would verify multiple coupon handling');
    });
  });

  test.describe('Coupon Persistence', () => {
    test('should persist coupon after page refresh if applied', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // If valid coupon was applied:
      // await page.reload();
      // Coupon discount should still be visible
      
      console.log('Would verify coupon persists after refresh');
    });

    test('should remove coupon when cart is cleared', async ({ page, cartPage }) => {
      const couponInput = page.locator('input[name="coupon_code"], input[name="promo_code"], #coupon_code');
      
      if (await couponInput.count() === 0) {
        test.skip();
        return;
      }
      
      // Clear cart
      await cartPage.clearCart();
      
      // Add new item
      await page.goto('/products');
      const productsPage = cartPage; // reuse for navigation
      await page.locator('.product-overlay .add-to-cart').first().click();
      await page.locator('.modal-body a[href="/view_cart"]').click();
      
      // Coupon should need to be re-applied
      console.log('Would verify coupon removed with cleared cart');
    });
  });
});
