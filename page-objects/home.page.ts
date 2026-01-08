import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Home Page Object
 */
export class HomePage extends BasePage {
  readonly featuredProductsSection: Locator;
  readonly featuredProducts: Locator;
  readonly categorySection: Locator;
  readonly categories: Locator;
  readonly womenCategory: Locator;
  readonly menCategory: Locator;
  readonly kidsCategory: Locator;
  readonly brandsSection: Locator;
  readonly brands: Locator;
  readonly subscribeEmail: Locator;
  readonly subscribeButton: Locator;
  readonly carousel: Locator;
  readonly viewProductButtons: Locator;
  readonly addToCartButtons: Locator;

  constructor(page: Page) {
    super(page);
    
    this.featuredProductsSection = page.locator('.features_items, .recommended_items');
    this.featuredProducts = page.locator('.features_items .product-image-wrapper, .productinfo');
    this.categorySection = page.locator('.left-sidebar .category-products, #accordian');
    this.categories = page.locator('.panel-group .panel');
    this.womenCategory = page.locator('a[href="#Women"]');
    this.menCategory = page.locator('a[href="#Men"]');
    this.kidsCategory = page.locator('a[href="#Kids"]');
    this.brandsSection = page.locator('.brands_products');
    this.brands = page.locator('.brands-name li a');
    this.subscribeEmail = page.locator('#susbscribe_email');
    this.subscribeButton = page.locator('#subscribe');
    this.carousel = page.locator('#slider-carousel');
    this.viewProductButtons = page.locator('a[href*="/product_details/"]');
    this.addToCartButtons = page.locator('.add-to-cart, a[data-product-id]:has-text("Add to cart")');
  }

  /**
   * Navigate to home page
   */
  async navigate(): Promise<void> {
    await this.goto('/');
    await this.waitForLoad();
  }

  /**
   * Verify home page is displayed
   */
  async verifyHomePageDisplayed(): Promise<void> {
    await expect(this.featuredProductsSection.first()).toBeVisible();
    await expect(this.categorySection).toBeVisible();
  }

  /**
   * Get count of featured products
   */
  async getFeaturedProductsCount(): Promise<number> {
    return await this.featuredProducts.count();
  }

  /**
   * Click on a category to expand it
   */
  async expandCategory(categoryName: 'Women' | 'Men' | 'Kids'): Promise<void> {
    const categoryMap = {
      Women: this.womenCategory,
      Men: this.menCategory,
      Kids: this.kidsCategory,
    };
    
    await categoryMap[categoryName].click();
    // Wait for accordion content to be visible
    const contentSelector = `#${categoryName}`;
    await expect(this.page.locator(contentSelector)).toBeVisible({ timeout: 3000 });
  }

  /**
   * Select a subcategory within an expanded category
   */
  async selectSubcategory(subcategoryName: string): Promise<void> {
    const subcategory = this.page.locator(`a:has-text("${subcategoryName}")`).first();
    await subcategory.click();
    await this.waitForLoad();
  }

  /**
   * Get list of available brands
   */
  async getBrands(): Promise<string[]> {
    const brands: string[] = [];
    const count = await this.brands.count();
    for (let i = 0; i < count; i++) {
      const text = await this.brands.nth(i).textContent();
      if (text) {
        // Extract brand name (remove count in parentheses)
        const brandName = text.replace(/\(\d+\)/, '').trim();
        brands.push(brandName);
      }
    }
    return brands;
  }

  /**
   * Click on a brand to filter products
   */
  async selectBrand(brandName: string): Promise<void> {
    const brand = this.brands.filter({ hasText: brandName }).first();
    await brand.click();
    await this.waitForLoad();
  }

  /**
   * View a specific featured product by index
   */
  async viewFeaturedProduct(index: number): Promise<void> {
    await this.viewProductButtons.nth(index).click();
    await this.page.waitForURL('**/product_details/**');
  }

  /**
   * Add a featured product to cart by index (hover method)
   */
  async addFeaturedProductToCart(index: number): Promise<void> {
    const product = this.featuredProducts.nth(index);
    await product.hover();
    
    // Wait for overlay to appear and click add to cart
    const addToCartBtn = product.locator('.add-to-cart, a[data-product-id]').first();
    await addToCartBtn.click();
  }

  /**
   * Subscribe with email
   */
  async subscribe(email: string): Promise<void> {
    await this.subscribeEmail.fill(email);
    await this.subscribeButton.click();
  }

  /**
   * Get product name by index
   */
  async getProductName(index: number): Promise<string> {
    const product = this.featuredProducts.nth(index);
    const nameElement = product.locator('p, .productinfo p').first();
    return await nameElement.textContent() || '';
  }

  /**
   * Get product price by index
   */
  async getProductPrice(index: number): Promise<string> {
    const product = this.featuredProducts.nth(index);
    const priceElement = product.locator('h2, .productinfo h2').first();
    return await priceElement.textContent() || '';
  }

  /**
   * Click "View Product" for a specific product
   */
  async clickViewProduct(productIndex: number): Promise<void> {
    const viewButton = this.page.locator('.choose a[href*="/product_details/"]').nth(productIndex);
    await viewButton.scrollIntoViewIfNeeded();
    await viewButton.click();
    await this.page.waitForURL('**/product_details/**');
  }
}
