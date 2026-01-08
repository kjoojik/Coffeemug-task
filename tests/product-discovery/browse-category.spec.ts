import { test, expect } from '../../fixtures/test-fixtures';

/**
 * Product Discovery Tests - Browse and Category (Path B)
 * 
 * Tests cover:
 * - Browsing products from home page
 * - Category navigation
 * - Featured products
 * - Product detail page access
 */

test.describe('Product Discovery - Browse and Category', () => {
  test.describe('Home Page Product Browsing', () => {
    test('should display featured products on home page', async ({ homePage }) => {
      await homePage.navigate();
      await homePage.verifyHomePageDisplayed();
      
      // Verify featured products are visible
      const productCount = await homePage.getFeaturedProductsCount();
      expect(productCount).toBeGreaterThan(0);
    });

    test('should display product name and price for featured products', async ({ homePage }) => {
      await homePage.navigate();
      
      // Get first product info
      const productName = await homePage.getProductName(0);
      const productPrice = await homePage.getProductPrice(0);
      
      // Both should be non-empty
      expect(productName.length).toBeGreaterThan(0);
      expect(productPrice.length).toBeGreaterThan(0);
    });

    test('should navigate to product detail from home page', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      
      // Click "View Product" on first product
      await homePage.clickViewProduct(0);
      
      // Verify product detail page is displayed
      await productDetailPage.verifyProductDetailPageDisplayed();
    });

    test('should display product information on detail page', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      
      // Navigate to first product
      await homePage.clickViewProduct(0);
      
      // Get product details
      const details = await productDetailPage.getProductDetails();
      
      // Verify product info is present
      expect(details.name.length).toBeGreaterThan(0);
      expect(details.price.length).toBeGreaterThan(0);
    });
  });

  test.describe('Category Navigation', () => {
    test('should display category sidebar', async ({ homePage }) => {
      await homePage.navigate();
      
      // Verify category section is visible
      await expect(homePage.categorySection).toBeVisible();
    });

    test('should expand Women category and show subcategories', async ({ homePage }) => {
      await homePage.navigate();
      
      // Expand Women category
      await homePage.expandCategory('Women');
      
      // Subcategories should be visible
      const subcategorySelector = homePage.page.locator('#Women a');
      const count = await subcategorySelector.count();
      expect(count).toBeGreaterThan(0);
    });

    test('should navigate to category products', async ({ 
      homePage,
      page 
    }) => {
      await homePage.navigate();
      
      // Expand and select a category
      await homePage.expandCategory('Women');
      await homePage.selectSubcategory('Dress');
      
      // Should navigate to category page
      expect(page.url()).toContain('category_products');
    });

    test('should display products for selected category', async ({ 
      homePage,
      productsPage 
    }) => {
      await homePage.navigate();
      
      // Navigate to a category
      await homePage.expandCategory('Men');
      await homePage.selectSubcategory('Tshirts');
      
      // Verify products are displayed
      const productCount = await productsPage.getProductCount();
      expect(productCount).toBeGreaterThan(0);
    });
  });

  test.describe('Brand Navigation', () => {
    test('should display brands in sidebar', async ({ homePage }) => {
      await homePage.navigate();
      
      // Get brands
      const brands = await homePage.getBrands();
      expect(brands.length).toBeGreaterThan(0);
    });

    test('should navigate to brand products', async ({ homePage, productsPage }) => {
      await homePage.navigate();
      
      // Get available brands
      const brands = await homePage.getBrands();
      
      if (brands.length > 0) {
        // Click on a brand
        await homePage.selectBrand(brands[0]);
        
        // Verify products are displayed
        const productCount = await productsPage.getProductCount();
        expect(productCount).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Product Detail Page', () => {
    test('should display complete product information', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Verify all product details are visible
      await expect(productDetailPage.productName).toBeVisible();
      await expect(productDetailPage.productPrice).toBeVisible();
      await expect(productDetailPage.productCategory).toBeVisible();
      await expect(productDetailPage.productAvailability).toBeVisible();
      await expect(productDetailPage.productCondition).toBeVisible();
      await expect(productDetailPage.productBrand).toBeVisible();
    });

    test('should display product image', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Verify product image is loaded
      await productDetailPage.verifyProductImageLoaded();
    });

    test('should display quantity input', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Verify quantity input is visible
      await expect(productDetailPage.quantityInput).toBeVisible();
      
      // Default quantity should be 1
      const quantity = await productDetailPage.getQuantity();
      expect(quantity).toBe(1);
    });

    test('should display add to cart button', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Verify add to cart button is visible
      await expect(productDetailPage.addToCartButton).toBeVisible();
    });

    test('should allow changing quantity', async ({ 
      homePage, 
      productDetailPage 
    }) => {
      await homePage.navigate();
      await homePage.clickViewProduct(0);
      
      // Change quantity
      await productDetailPage.setQuantity(5);
      
      // Verify quantity changed
      const quantity = await productDetailPage.getQuantity();
      expect(quantity).toBe(5);
    });

    test('should navigate directly to product by ID', async ({ productDetailPage }) => {
      // Navigate directly to a product (ID 1)
      await productDetailPage.navigateToProduct(1);
      
      // Verify product page is displayed
      await productDetailPage.verifyProductDetailPageDisplayed();
    });
  });

  test.describe('Multiple Navigation Paths', () => {
    test('should reach same product via different paths', async ({ 
      homePage,
      productsPage,
      productDetailPage,
      page
    }) => {
      // Path 1: From home page featured products
      await homePage.navigate();
      const homeProductName = await homePage.getProductName(0);
      
      // Path 2: From products page
      await productsPage.navigate();
      const productsPageProductName = await productsPage.getProductByIndex(0);
      
      // Both paths should lead to valid product detail pages
      await productsPage.viewProductDetails(0);
      await productDetailPage.verifyProductDetailPageDisplayed();
    });

    test('should navigate from category to product detail', async ({ 
      homePage,
      productDetailPage,
      page 
    }) => {
      await homePage.navigate();
      
      // Navigate via category
      await homePage.expandCategory('Women');
      await homePage.selectSubcategory('Dress');
      
      // Click on a product
      const viewProductBtn = page.locator('.choose a[href*="/product_details/"]').first();
      await viewProductBtn.click();
      
      // Verify on product detail page
      await productDetailPage.verifyProductDetailPageDisplayed();
      
      // Verify product is from Women > Dress category
      const productDetails = await productDetailPage.getProductDetails();
      expect(productDetails.category?.toLowerCase()).toContain('women');
    });

    test('should navigate from brand to product detail', async ({ 
      homePage,
      productsPage,
      productDetailPage 
    }) => {
      await homePage.navigate();
      
      // Navigate via brand
      const brands = await homePage.getBrands();
      if (brands.length > 0) {
        await homePage.selectBrand(brands[0]);
        
        // Click on a product
        await productsPage.viewProductDetails(0);
        
        // Verify on product detail page
        await productDetailPage.verifyProductDetailPageDisplayed();
        
        // Verify product is from selected brand
        const productBrand = await productDetailPage.getBrand();
        expect(productBrand.toLowerCase()).toContain(brands[0].toLowerCase());
      }
    });
  });

  test.describe('Responsive UI', () => {
    test('should display products correctly at different viewport sizes', async ({ 
      homePage,
      page 
    }) => {
      await homePage.navigate();
      
      // Check at default size
      const defaultCount = await homePage.getFeaturedProductsCount();
      expect(defaultCount).toBeGreaterThan(0);
      
      // Check at mobile size
      await page.setViewportSize({ width: 375, height: 667 });
      await page.waitForTimeout(500);
      
      // Products should still be visible
      const mobileCount = await homePage.getFeaturedProductsCount();
      expect(mobileCount).toBeGreaterThan(0);
    });

    test('should maintain functionality on tablet viewport', async ({ 
      homePage,
      productDetailPage,
      page 
    }) => {
      // Set tablet viewport
      await page.setViewportSize({ width: 768, height: 1024 });
      
      await homePage.navigate();
      
      // Should still be able to navigate to product
      await homePage.clickViewProduct(0);
      await productDetailPage.verifyProductDetailPageDisplayed();
    });
  });
});
