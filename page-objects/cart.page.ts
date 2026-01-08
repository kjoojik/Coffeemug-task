import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { CartItem, CartSummary } from '../types';
import { extractPrice } from '../utils/helpers';

/**
 * Cart Page Object
 */
export class CartPage extends BasePage {
  // Cart container
  readonly cartContainer: Locator;
  readonly cartTable: Locator;
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;
  
  // Cart item elements (relative to item row)
  readonly itemImages: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemQuantities: Locator;
  readonly itemTotals: Locator;
  readonly deleteButtons: Locator;
  
  // Cart summary
  readonly totalPrice: Locator;
  
  // Checkout
  readonly proceedToCheckoutButton: Locator;
  readonly registerLoginLink: Locator;
  
  // Modals
  readonly checkoutModal: Locator;
  readonly modalRegisterLink: Locator;
  readonly modalLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    
    this.cartContainer = page.locator('#cart_info');
    this.cartTable = page.locator('#cart_info_table');
    this.cartItems = page.locator('#cart_info_table tbody tr');
    this.emptyCartMessage = page.locator('#empty_cart, .text-center:has-text("Cart is empty")');
    
    // Item elements
    this.itemImages = page.locator('.cart_product img');
    this.itemNames = page.locator('.cart_description h4 a');
    this.itemPrices = page.locator('.cart_price p');
    this.itemQuantities = page.locator('.cart_quantity button');
    this.itemTotals = page.locator('.cart_total_price');
    this.deleteButtons = page.locator('.cart_quantity_delete');
    
    // Total - note: site doesn't have a clear total, so we calculate from items
    this.totalPrice = page.locator('.cart_total_price').last();
    
    // Checkout
    this.proceedToCheckoutButton = page.locator('.check_out, a:has-text("Proceed To Checkout")');
    this.registerLoginLink = page.locator('a[href="/login"]:has-text("Register / Login")');
    
    // Modal
    this.checkoutModal = page.locator('.modal-content');
    this.modalRegisterLink = page.locator('.modal-body a[href="/login"]:has-text("Register")');
    this.modalLoginLink = page.locator('.modal-body a[href="/login"]:has-text("Login")');
  }

  /**
   * Navigate to cart page
   */
  async navigate(): Promise<void> {
    await this.goto('/view_cart');
    await this.waitForLoad();
    await this.handleOverlays();
  }

  /**
   * Verify cart page is displayed
   */
  async verifyCartPageDisplayed(): Promise<void> {
    await expect(this.cartContainer).toBeVisible();
  }

  /**
   * Check if cart is empty
   */
  async isCartEmpty(): Promise<boolean> {
    const itemCount = await this.cartItems.count();
    return itemCount === 0;
  }

  /**
   * Verify cart is empty
   */
  async verifyCartIsEmpty(): Promise<void> {
    // Either no items or empty cart message visible
    const isEmpty = await this.isCartEmpty();
    if (!isEmpty) {
      const messageVisible = await this.emptyCartMessage.isVisible().catch(() => false);
      expect(isEmpty || messageVisible).toBeTruthy();
    }
  }

  /**
   * Get number of items in cart
   */
  async getItemCount(): Promise<number> {
    return await this.cartItems.count();
  }

  /**
   * Get cart item details by index
   */
  async getItemByIndex(index: number): Promise<CartItem> {
    const row = this.cartItems.nth(index);
    
    const name = await row.locator('.cart_description h4 a').textContent() || '';
    const priceText = await row.locator('.cart_price p').textContent() || '';
    const quantityText = await row.locator('.cart_quantity button').textContent() || '';
    const totalText = await row.locator('.cart_total_price').textContent() || '';
    
    return {
      name: name.trim(),
      price: priceText.trim(),
      quantity: parseInt(quantityText) || 1,
      totalPrice: totalText.trim(),
    };
  }

  /**
   * Get all cart items
   */
  async getAllItems(): Promise<CartItem[]> {
    const items: CartItem[] = [];
    const count = await this.getItemCount();
    
    for (let i = 0; i < count; i++) {
      items.push(await this.getItemByIndex(i));
    }
    
    return items;
  }

  /**
   * Get item by name
   */
  async getItemByName(productName: string): Promise<CartItem | null> {
    const items = await this.getAllItems();
    return items.find(item => 
      item.name.toLowerCase().includes(productName.toLowerCase())
    ) || null;
  }

  /**
   * Remove item by index
   */
  async removeItem(index: number): Promise<void> {
    const initialCount = await this.cartItems.count();
    const deleteButton = this.deleteButtons.nth(index);
    await deleteButton.click();
    // Wait for the item count to decrease or cart to be empty
    if (initialCount > 1) {
      await expect(this.cartItems).toHaveCount(initialCount - 1, { timeout: 5000 });
    } else {
      // If it was the last item, wait for empty state
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Remove item by name
   */
  async removeItemByName(productName: string): Promise<void> {
    const row = this.cartItems.filter({ hasText: productName }).first();
    const initialCount = await this.cartItems.count();
    const deleteButton = row.locator('.cart_quantity_delete');
    await deleteButton.click();
    // Wait for item to be removed
    if (initialCount > 1) {
      await expect(this.cartItems).toHaveCount(initialCount - 1, { timeout: 5000 });
    } else {
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Remove all items from cart
   */
  async clearCart(): Promise<void> {
    while (!(await this.isCartEmpty())) {
      const countBefore = await this.cartItems.count();
      await this.removeItem(0);
      // Verify count decreased before continuing
      if (countBefore > 1) {
        await expect(this.cartItems).toHaveCount(countBefore - 1, { timeout: 5000 }).catch(() => {});
      }
    }
  }

  /**
   * Calculate total from individual items
   */
  async calculateTotal(): Promise<number> {
    const items = await this.getAllItems();
    return items.reduce((sum, item) => {
      const total = extractPrice(item.totalPrice.toString());
      return sum + total;
    }, 0);
  }

  /**
   * Verify cart contains specific product
   */
  async verifyCartContainsProduct(productName: string): Promise<void> {
    const item = await this.getItemByName(productName);
    expect(item).not.toBeNull();
  }

  /**
   * Verify item quantity
   */
  async verifyItemQuantity(productName: string, expectedQuantity: number): Promise<void> {
    const item = await this.getItemByName(productName);
    expect(item).not.toBeNull();
    expect(item?.quantity).toBe(expectedQuantity);
  }

  /**
   * Verify item price matches expected
   */
  async verifyItemPrice(productName: string, expectedPrice: number): Promise<void> {
    const item = await this.getItemByName(productName);
    expect(item).not.toBeNull();
    const actualPrice = extractPrice(item?.price.toString() || '');
    expect(actualPrice).toBe(expectedPrice);
  }

  /**
   * Verify total price calculation is correct
   */
  async verifyTotalCalculation(): Promise<void> {
    const items = await this.getAllItems();
    
    for (const item of items) {
      const unitPrice = extractPrice(item.price.toString());
      const totalPrice = extractPrice(item.totalPrice.toString());
      const expectedTotal = unitPrice * item.quantity;
      
      // Allow for small floating point differences
      expect(Math.abs(totalPrice - expectedTotal)).toBeLessThan(0.01);
    }
  }

  /**
   * Proceed to checkout
   */
  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }

  /**
   * Proceed to checkout (guest - shows modal)
   */
  async proceedToCheckoutAsGuest(): Promise<void> {
    await this.proceedToCheckoutButton.click();
    // Modal should appear for non-logged-in users
    await this.checkoutModal.waitFor({ state: 'visible' });
  }

  /**
   * Click register/login from checkout modal
   */
  async clickRegisterLoginFromModal(): Promise<void> {
    await this.modalRegisterLink.or(this.modalLoginLink).click();
    await this.page.waitForURL('**/login');
  }

  /**
   * Get cart summary
   */
  async getCartSummary(): Promise<CartSummary> {
    const items = await this.getAllItems();
    const total = await this.calculateTotal();
    
    return {
      items,
      subtotal: total,
      total,
    };
  }

  /**
   * Verify cart has expected number of items
   */
  async verifyItemCount(expectedCount: number): Promise<void> {
    const actualCount = await this.getItemCount();
    expect(actualCount).toBe(expectedCount);
  }

  /**
   * Wait for cart to update after mutation
   */
  async waitForCartUpdate(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    // Verify cart table is still visible and stable
    await expect(this.cartContainer).toBeVisible({ timeout: 5000 }).catch(() => {});
  }

  /**
   * Get quantity for item at index
   */
  async getItemQuantityByIndex(index: number): Promise<number> {
    const row = this.cartItems.nth(index);
    const quantityText = await row.locator('.cart_quantity button').textContent() || '1';
    return parseInt(quantityText) || 1;
  }

  /**
   * Verify item was removed (by checking count decreased)
   */
  async verifyItemRemoved(previousCount: number): Promise<void> {
    const newCount = await this.getItemCount();
    expect(newCount).toBe(previousCount - 1);
  }
}
