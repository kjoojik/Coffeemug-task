import { Page, Locator, expect } from '@playwright/test';
import { handleCookieConsent, handleAdOverlay, waitForPageLoad } from '../utils/helpers';

/**
 * Base Page Object containing common functionality for all pages
 */
export class BasePage {
  readonly page: Page;

  // Common navigation elements
  readonly header: Locator;
  readonly footer: Locator;
  readonly navMenu: Locator;
  readonly loginSignupLink: Locator;
  readonly logoutLink: Locator;
  readonly loggedInUser: Locator;
  readonly cartLink: Locator;
  readonly productsLink: Locator;
  readonly homeLink: Locator;
  readonly contactUsLink: Locator;
  readonly deleteAccountLink: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Initialize common locators
    this.header = page.locator('header, .header-top, .header-middle');
    this.footer = page.locator('footer, #footer');
    this.navMenu = page.locator('.navbar-nav, .nav, nav');
    this.loginSignupLink = page.locator('a[href="/login"]');
    this.logoutLink = page.locator('a[href="/logout"]');
    this.loggedInUser = page.locator('a:has-text("Logged in as")');
    this.cartLink = page.locator('a[href="/view_cart"]');
    this.productsLink = page.locator('a[href="/products"]');
    this.homeLink = page.locator('a[href="/"]').first();
    this.contactUsLink = page.locator('a[href="/contact_us"]');
    this.deleteAccountLink = page.locator('a[href="/delete_account"]');
  }

  /**
   * Navigate to the base URL
   */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
    await this.handleOverlays();
  }

  /**
   * Handle any popups or overlays that might interfere with tests
   */
  async handleOverlays(): Promise<void> {
    await handleCookieConsent(this.page);
    await handleAdOverlay(this.page);
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForLoad(): Promise<void> {
    await waitForPageLoad(this.page);
  }

  /**
   * Check if user is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    try {
      await this.loggedInUser.waitFor({ state: 'visible', timeout: 3000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the logged-in username
   */
  async getLoggedInUsername(): Promise<string | null> {
    if (await this.isLoggedIn()) {
      const text = await this.loggedInUser.textContent();
      // Extract username from "Logged in as <username>"
      const match = text?.match(/Logged in as (.+)/);
      return match ? match[1].trim() : null;
    }
    return null;
  }

  /**
   * Navigate to login/signup page
   */
  async goToLoginSignup(): Promise<void> {
    await this.loginSignupLink.click();
    await this.page.waitForURL('**/login');
  }

  /**
   * Logout the current user
   */
  async logout(): Promise<void> {
    await this.logoutLink.click();
    await this.page.waitForURL('**/login');
  }

  /**
   * Navigate to cart
   */
  async goToCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.waitForURL('**/view_cart');
  }

  /**
   * Navigate to products page
   */
  async goToProducts(): Promise<void> {
    await this.productsLink.click();
    await this.page.waitForURL('**/products');
  }

  /**
   * Navigate to home page
   */
  async goToHome(): Promise<void> {
    await this.homeLink.click();
    await this.page.waitForURL('/');
  }

  /**
   * Get current page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Get current URL
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Verify page contains specific text
   */
  async verifyPageContainsText(text: string): Promise<void> {
    await expect(this.page.locator('body')).toContainText(text);
  }

  /**
   * Scroll to top of page
   */
  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Scroll to bottom of page
   */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Refresh the page
   */
  async refresh(): Promise<void> {
    await this.page.reload();
    await this.handleOverlays();
  }

  /**
   * Delete account (for cleanup)
   */
  async deleteAccount(): Promise<void> {
    await this.deleteAccountLink.click();
    await this.page.waitForURL('**/delete_account');
  }
}
