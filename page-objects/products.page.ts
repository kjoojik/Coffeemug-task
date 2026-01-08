import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { Product, SearchFilters } from '../types';
import { extractPrice, waitForListStable } from '../utils/helpers';

/**
 * Products Page Object
 */
export class ProductsPage extends BasePage {
  // Page elements
  readonly pageTitle: Locator;
  readonly allProductsHeader: Locator;
  
  // Search elements
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsHeader: Locator;
  
  // Product grid
  readonly productContainer: Locator;
  readonly products: Locator;
  readonly productCards: Locator;
  readonly viewProductLinks: Locator;
  readonly addToCartOverlayButtons: Locator;
  
  // Sidebar filters
  readonly categorySection: Locator;
  readonly brandSection: Locator;
  readonly brands: Locator;
  readonly womenCategory: Locator;
  readonly menCategory: Locator;
  readonly kidsCategory: Locator;
  
  // Modal
  readonly addedModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page);
    
    this.pageTitle = page.locator('.title');
    this.allProductsHeader = page.locator('h2.title:has-text("All Products")');
    
    // Search
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.searchedProductsHeader = page.locator('h2.title:has-text("Searched Products")');
    
    // Products
    this.productContainer = page.locator('.features_items');
    this.products = page.locator('.features_items .product-image-wrapper');
    this.productCards = page.locator('.features_items .col-sm-4');
    this.viewProductLinks = page.locator('.choose a[href*="/product_details/"]');
    this.addToCartOverlayButtons = page.locator('.product-overlay .add-to-cart');
    
    // Sidebar
    this.categorySection = page.locator('.left-sidebar .category-products');
    this.brandSection = page.locator('.brands_products');
    this.brands = page.locator('.brands-name li a');
    this.womenCategory = page.locator('a[href="#Women"]');
    this.menCategory = page.locator('a[href="#Men"]');
    this.kidsCategory = page.locator('a[href="#Kids"]');
    
    // Modal after adding to cart
    this.addedModal = page.locator('.modal-content');
    this.continueShoppingButton = page.locator('button.close-modal, button:has-text("Continue Shopping")');
    this.viewCartButton = page.locator('a[href="/view_cart"] u, .modal-body a[href="/view_cart"]');
  }

  /**
   * Navigate to products page
   */
  async navigate(): Promise<void> {
    await this.goto('/products');
    await this.waitForLoad();
    await this.handleOverlays();
  }

  /**
   * Verify products page is displayed
   */
  async verifyProductsPageDisplayed(): Promise<void> {
    await expect(this.allProductsHeader).toBeVisible();
    await expect(this.productContainer).toBeVisible();
  }

  /**
   * Search for products
   */
  async searchProducts(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Search and verify results header appears
   */
  async searchAndVerify(query: string): Promise<void> {
    await this.searchProducts(query);
    await expect(this.searchedProductsHeader).toBeVisible();
  }

  /**
   * Get count of displayed products
   */
  async getProductCount(): Promise<number> {
    // Wait for network to be idle before counting
    await this.page.waitForLoadState('networkidle').catch(() => {});
    return await this.products.count();
  }

  /**
   * Get all product names
   */
  async getProductNames(): Promise<string[]> {
    const names: string[] = [];
    const count = await this.products.count();
    
    for (let i = 0; i < count; i++) {
      const productCard = this.products.nth(i);
      const nameElement = productCard.locator('.productinfo p');
      const name = await nameElement.textContent();
      if (name) names.push(name.trim());
    }
    
    return names;
  }

  /**
   * Get product info by index
   */
  async getProductByIndex(index: number): Promise<Product> {
    const productCard = this.products.nth(index);
    
    const nameElement = productCard.locator('.productinfo p');
    const priceElement = productCard.locator('.productinfo h2');
    
    const name = await nameElement.textContent() || '';
    const price = await priceElement.textContent() || '';
    
    return {
      name: name.trim(),
      price: price.trim(),
    };
  }

  /**
   * Verify search results contain expected term
   */
  async verifySearchResultsContain(searchTerm: string): Promise<void> {
    const names = await this.getProductNames();
    const matchingProducts = names.filter(name => 
      name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // At least some products should match the search term
    // Note: Sometimes search results include related products
    expect(matchingProducts.length).toBeGreaterThan(0);
  }

  /**
   * Verify no results scenario
   */
  async verifyNoResults(): Promise<void> {
    const count = await this.getProductCount();
    expect(count).toBe(0);
  }

  /**
   * Click on a brand to filter
   */
  async filterByBrand(brandName: string): Promise<void> {
    const brand = this.brands.filter({ hasText: brandName }).first();
    await brand.scrollIntoViewIfNeeded();
    await brand.click();
    await this.page.waitForLoadState('networkidle');
    await this.handleOverlays();
  }

  /**
   * Verify brand filter is applied (header shows brand name)
   */
  async verifyBrandFilterApplied(brandName: string): Promise<void> {
    const header = this.page.locator('.title, h2.title');
    await expect(header).toContainText(brandName, { ignoreCase: true });
  }

  /**
   * Expand a category
   */
  async expandCategory(category: 'Women' | 'Men' | 'Kids'): Promise<void> {
    const categoryMap = {
      Women: this.womenCategory,
      Men: this.menCategory,
      Kids: this.kidsCategory,
    };
    
    await categoryMap[category].click();
    // Wait for accordion content to be visible
    const contentSelector = `#${category}`;
    await expect(this.page.locator(contentSelector)).toBeVisible({ timeout: 3000 });
  }

  /**
   * Select a subcategory within an expanded category
   */
  async selectSubcategory(subcategoryName: string): Promise<void> {
    const subcategory = this.page.locator(`#${subcategoryName.replace(/\s/g, '')} a, a:has-text("${subcategoryName}")`).first();
    await subcategory.click();
    await this.page.waitForLoadState('networkidle');
    await this.handleOverlays();
  }

  /**
   * Verify category filter applied
   */
  async verifyCategoryFilterApplied(categoryName: string): Promise<void> {
    const header = this.page.locator('.title, h2.title');
    await expect(header).toContainText(categoryName, { ignoreCase: true });
  }

  /**
   * View product details by index
   */
  async viewProductDetails(index: number): Promise<void> {
    const viewLink = this.viewProductLinks.nth(index);
    await viewLink.scrollIntoViewIfNeeded();
    await viewLink.click();
    await this.page.waitForURL('**/product_details/**');
  }

  /**
   * Add product to cart by index (hover method)
   */
  async addProductToCart(index: number): Promise<void> {
    const product = this.products.nth(index);
    await product.scrollIntoViewIfNeeded();
    await product.hover();
    
    // Wait for overlay to appear using visibility check
    const addButton = product.locator('.product-overlay .add-to-cart');
    await expect(addButton).toBeVisible({ timeout: 3000 });
    
    // Click the add to cart button in overlay
    await addButton.click();
    
    // Wait for modal to appear
    await expect(this.addedModal).toBeVisible({ timeout: 5000 });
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
  async viewCartFromModal(): Promise<void> {
    await this.viewCartButton.click();
    await this.page.waitForURL('**/view_cart');
  }

  /**
   * Add multiple products to cart
   */
  async addMultipleProductsToCart(indices: number[]): Promise<void> {
    for (const index of indices) {
      await this.addProductToCart(index);
      if (index !== indices[indices.length - 1]) {
        await this.continueShopping();
      }
    }
  }

  /**
   * Get all product prices as numbers
   */
  async getProductPrices(): Promise<number[]> {
    const prices: number[] = [];
    const count = await this.products.count();
    
    for (let i = 0; i < count; i++) {
      const priceElement = this.products.nth(i).locator('.productinfo h2');
      const priceText = await priceElement.textContent() || '';
      prices.push(extractPrice(priceText));
    }
    
    return prices;
  }

  /**
   * Verify all displayed products are within price range
   */
  async verifyProductsInPriceRange(minPrice: number, maxPrice: number): Promise<void> {
    const prices = await this.getProductPrices();
    
    for (const price of prices) {
      expect(price).toBeGreaterThanOrEqual(minPrice);
      expect(price).toBeLessThanOrEqual(maxPrice);
    }
  }

  /**
   * Wait for product list to stabilize
   */
  async waitForProductsToLoad(): Promise<void> {
    await waitForListStable(this.page, '.features_items .product-image-wrapper');
  }

  /**
   * Get available brands
   */
  async getAvailableBrands(): Promise<string[]> {
    const brands: string[] = [];
    const count = await this.brands.count();
    
    for (let i = 0; i < count; i++) {
      const text = await this.brands.nth(i).textContent();
      if (text) {
        const brandName = text.replace(/\(\d+\)/, '').trim();
        brands.push(brandName);
      }
    }
    
    return brands;
  }
}
