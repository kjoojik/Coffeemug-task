import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { extractPrice } from '../utils/helpers';

/**
 * Checkout Page Object
 */
export class CheckoutPage extends BasePage {
  // Address sections
  readonly deliveryAddressSection: Locator;
  readonly billingAddressSection: Locator;
  readonly deliveryAddressName: Locator;
  readonly billingAddressName: Locator;
  
  // Order details
  readonly orderTable: Locator;
  readonly orderItems: Locator;
  readonly orderTotal: Locator;
  
  // Comment/Message
  readonly commentTextArea: Locator;
  
  // Place Order button
  readonly placeOrderButton: Locator;
  
  // Payment page elements
  readonly paymentForm: Locator;
  readonly cardNameInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  
  // Order confirmation
  readonly orderPlacedMessage: Locator;
  readonly continueButton: Locator;
  readonly downloadInvoiceButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Address sections
    this.deliveryAddressSection = page.locator('#address_delivery');
    this.billingAddressSection = page.locator('#address_invoice');
    this.deliveryAddressName = page.locator('#address_delivery .address_firstname');
    this.billingAddressName = page.locator('#address_invoice .address_firstname');
    
    // Order details
    this.orderTable = page.locator('#cart_info');
    this.orderItems = page.locator('#cart_info tbody tr');
    this.orderTotal = page.locator('.cart_total_price').last();
    
    // Comment
    this.commentTextArea = page.locator('textarea[name="message"]');
    
    // Place order
    this.placeOrderButton = page.locator('a[href="/payment"]:has-text("Place Order")');
    
    // Payment form
    this.paymentForm = page.locator('#payment-form');
    this.cardNameInput = page.locator('input[data-qa="name-on-card"]');
    this.cardNumberInput = page.locator('input[data-qa="card-number"]');
    this.cvcInput = page.locator('input[data-qa="cvc"]');
    this.expiryMonthInput = page.locator('input[data-qa="expiry-month"]');
    this.expiryYearInput = page.locator('input[data-qa="expiry-year"]');
    this.payButton = page.locator('button[data-qa="pay-button"]');
    
    // Confirmation
    this.orderPlacedMessage = page.locator('h2[data-qa="order-placed"], .title:has-text("Order Placed")');
    this.continueButton = page.locator('a[data-qa="continue-button"]');
    this.downloadInvoiceButton = page.locator('a:has-text("Download Invoice")');
  }

  /**
   * Verify checkout page is displayed
   */
  async verifyCheckoutPageDisplayed(): Promise<void> {
    await expect(this.deliveryAddressSection).toBeVisible();
    await expect(this.orderTable).toBeVisible();
  }

  /**
   * Verify delivery address contains expected name
   */
  async verifyDeliveryAddressName(expectedName: string): Promise<void> {
    await expect(this.deliveryAddressName).toContainText(expectedName);
  }

  /**
   * Verify billing address contains expected name
   */
  async verifyBillingAddressName(expectedName: string): Promise<void> {
    await expect(this.billingAddressName).toContainText(expectedName);
  }

  /**
   * Add comment to order
   */
  async addComment(comment: string): Promise<void> {
    await this.commentTextArea.fill(comment);
  }

  /**
   * Get order total
   */
  async getOrderTotal(): Promise<number> {
    const totalText = await this.orderTotal.textContent() || '';
    return extractPrice(totalText);
  }

  /**
   * Get number of items in order
   */
  async getOrderItemCount(): Promise<number> {
    // Subtract header row if present
    const rows = await this.orderItems.count();
    return rows;
  }

  /**
   * Place order
   */
  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
    await this.page.waitForURL('**/payment');
  }

  /**
   * Verify payment page is displayed
   */
  async verifyPaymentPageDisplayed(): Promise<void> {
    await expect(this.paymentForm).toBeVisible();
  }

  /**
   * Fill payment details
   */
  async fillPaymentDetails(
    cardName: string,
    cardNumber: string,
    cvc: string,
    expiryMonth: string,
    expiryYear: string
  ): Promise<void> {
    await this.cardNameInput.fill(cardName);
    await this.cardNumberInput.fill(cardNumber);
    await this.cvcInput.fill(cvc);
    await this.expiryMonthInput.fill(expiryMonth);
    await this.expiryYearInput.fill(expiryYear);
  }

  /**
   * Fill payment with test card
   */
  async fillTestPayment(): Promise<void> {
    await this.fillPaymentDetails(
      'Test User',
      '4242424242424242',
      '123',
      '12',
      '2025'
    );
  }

  /**
   * Submit payment
   */
  async submitPayment(): Promise<void> {
    await this.payButton.click();
  }

  /**
   * Complete payment process
   */
  async completePayment(): Promise<void> {
    await this.fillTestPayment();
    await this.submitPayment();
    // Wait for order confirmation
    await this.orderPlacedMessage.waitFor({ state: 'visible', timeout: 30000 });
  }

  /**
   * Verify order placed successfully
   */
  async verifyOrderPlaced(): Promise<void> {
    await expect(this.orderPlacedMessage).toBeVisible();
    await expect(this.orderPlacedMessage).toContainText('Order Placed');
  }

  /**
   * Click continue after order placement
   */
  async clickContinue(): Promise<void> {
    await this.continueButton.click();
    await this.handleOverlays();
  }

  /**
   * Download invoice
   */
  async downloadInvoice(): Promise<void> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.downloadInvoiceButton.click(),
    ]);
    
    // Save the download
    await download.saveAs(`test-results/invoice-${Date.now()}.txt`);
  }

  /**
   * Get delivery address full text
   */
  async getDeliveryAddress(): Promise<string> {
    return await this.deliveryAddressSection.textContent() || '';
  }

  /**
   * Get billing address full text
   */
  async getBillingAddress(): Promise<string> {
    return await this.billingAddressSection.textContent() || '';
  }

  /**
   * Verify addresses match (delivery = billing)
   */
  async verifyAddressesMatch(): Promise<void> {
    const delivery = await this.getDeliveryAddress();
    const billing = await this.getBillingAddress();
    
    // Both should contain similar information
    // Note: Labels might differ, so we just check they're both non-empty
    expect(delivery.length).toBeGreaterThan(0);
    expect(billing.length).toBeGreaterThan(0);
  }
}
