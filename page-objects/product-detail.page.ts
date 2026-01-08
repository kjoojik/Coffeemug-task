import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { Product } from '../types';
import { extractPrice } from '../utils/helpers';

/**
 * Product Detail Page Object
 */
export class ProductDetailPage extends BasePage {
  // Product information
  readonly productContainer: Locator;
  readonly productName: Locator;
  readonly productCategory: Locator;
  readonly productPrice: Locator;
  readonly productAvailability: Locator;
  readonly productCondition: Locator;
  readonly productBrand: Locator;
  readonly productImage: Locator;
  
  // Quantity and cart
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  
  // Review section
  readonly writeReviewHeader: Locator;
  readonly reviewNameInput: Locator;
  readonly reviewEmailInput: Locator;
  readonly reviewTextArea: Locator;
  readonly submitReviewButton: Locator;
  readonly reviewSuccessMessage: Locator;
  
  // Modal
  readonly addedModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Product info
    this.productContainer = page.locator('.product-information');
    this.productName = page.locator('.product-information h2');
    this.productCategory = page.locator('.product-information p:has-text("Category:")');
    this.productPrice = page.locator('.product-information span span, .product-information span:has-text("Rs.")');
    this.productAvailability = page.locator('.product-information p:has-text("Availability:")');
    this.productCondition = page.locator('.product-information p:has-text("Condition:")');
    this.productBrand = page.locator('.product-information p:has-text("Brand:")');
    this.productImage = page.locator('.view-product img, .product-image img');
    
    // Quantity and cart
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = page.locator('button.cart, button:has-text("Add to cart")');
    
    // Review
    this.writeReviewHeader = page.locator('a[href="#reviews"]');
    this.reviewNameInput = page.locator('#name');
    this.reviewEmailInput = page.locator('#email');
    this.reviewTextArea = page.locator('#review');
    this.submitReviewButton = page.locator('#button-review');
    this.reviewSuccessMessage = page.locator('.alert-success, span:has-text("Thank you for your review")');
    
    // Modal
    this.addedModal = page.locator('.modal-content');
    this.continueShoppingButton = page.locator('button.close-modal, button:has-text("Continue Shopping")');
    this.viewCartButton = page.locator('.modal-body a[href="/view_cart"]');
  }

  /**
   * Verify product detail page is displayed
   */
  async verifyProductDetailPageDisplayed(): Promise<void> {
    await expect(this.productContainer).toBeVisible();
    await expect(this.productName).toBeVisible();
    await expect(this.productPrice).toBeVisible();
  }

  /**
   * Get product details
   */
  async getProductDetails(): Promise<Product> {
    const name = await this.productName.textContent() || '';
    const priceText = await this.productPrice.textContent() || '';
    const categoryText = await this.productCategory.textContent() || '';
    const brandText = await this.productBrand.textContent() || '';
    
    return {
      name: name.trim(),
      price: priceText.trim(),
      category: categoryText.replace('Category:', '').trim(),
      brand: brandText.replace('Brand:', '').trim(),
    };
  }

  /**
   * Get product name
   */
  async getProductName(): Promise<string> {
    return await this.productName.textContent() || '';
  }

  /**
   * Get product price
   */
  async getProductPrice(): Promise<string> {
    return await this.productPrice.textContent() || '';
  }

  /**
   * Get product price as number
   */
  async getProductPriceAsNumber(): Promise<number> {
    const priceText = await this.getProductPrice();
    return extractPrice(priceText);
  }

  /**
   * Get product availability
   */
  async getAvailability(): Promise<string> {
    const text = await this.productAvailability.textContent() || '';
    return text.replace('Availability:', '').trim();
  }

  /**
   * Get product condition
   */
  async getCondition(): Promise<string> {
    const text = await this.productCondition.textContent() || '';
    return text.replace('Condition:', '').trim();
  }

  /**
   * Get product brand
   */
  async getBrand(): Promise<string> {
    const text = await this.productBrand.textContent() || '';
    return text.replace('Brand:', '').trim();
  }

  /**
   * Set quantity
   */
  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(quantity.toString());
  }

  /**
   * Get current quantity value
   */
  async getQuantity(): Promise<number> {
    const value = await this.quantityInput.inputValue();
    return parseInt(value) || 1;
  }

  /**
   * Increase quantity
   */
  async increaseQuantity(by: number = 1): Promise<void> {
    const current = await this.getQuantity();
    await this.setQuantity(current + by);
  }

  /**
   * Decrease quantity
   */
  async decreaseQuantity(by: number = 1): Promise<void> {
    const current = await this.getQuantity();
    await this.setQuantity(Math.max(1, current - by));
  }

  /**
   * Add product to cart with current quantity
   */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
    await this.addedModal.waitFor({ state: 'visible' });
  }

  /**
   * Add product to cart with specific quantity
   */
  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.setQuantity(quantity);
    await this.addToCart();
  }

  /**
   * Continue shopping after adding to cart
   */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.addedModal.waitFor({ state: 'hidden' });
  }

  /**
   * View cart after adding product
   */
  async viewCart(): Promise<void> {
    await this.viewCartButton.click();
    await this.page.waitForURL('**/view_cart');
  }

  /**
   * Submit a review
   */
  async submitReview(name: string, email: string, review: string): Promise<void> {
    await this.reviewNameInput.fill(name);
    await this.reviewEmailInput.fill(email);
    await this.reviewTextArea.fill(review);
    await this.submitReviewButton.click();
  }

  /**
   * Verify review submitted successfully
   */
  async verifyReviewSubmitted(): Promise<void> {
    await expect(this.reviewSuccessMessage).toBeVisible();
  }

  /**
   * Verify product has specific details
   */
  async verifyProductHasDetails(expectedDetails: Partial<Product>): Promise<void> {
    const actualDetails = await this.getProductDetails();
    
    if (expectedDetails.name) {
      expect(actualDetails.name.toLowerCase()).toContain(expectedDetails.name.toLowerCase());
    }
    if (expectedDetails.category) {
      expect(actualDetails.category?.toLowerCase()).toContain(expectedDetails.category.toLowerCase());
    }
    if (expectedDetails.brand) {
      expect(actualDetails.brand?.toLowerCase()).toContain(expectedDetails.brand.toLowerCase());
    }
  }

  /**
   * Verify product image is loaded
   */
  async verifyProductImageLoaded(): Promise<void> {
    await expect(this.productImage.first()).toBeVisible();
    // Verify the image has actually loaded
    const isLoaded = await this.productImage.first().evaluate((img: HTMLImageElement) => {
      return img.complete && img.naturalHeight !== 0;
    });
    expect(isLoaded).toBeTruthy();
  }

  /**
   * Navigate to product by ID
   */
  async navigateToProduct(productId: number): Promise<void> {
    await this.goto(`/product_details/${productId}`);
    await this.waitForLoad();
    await this.handleOverlays();
  }
}
