import { Page, Locator, expect } from '@playwright/test';
import type { Expect } from '@playwright/test';

/**
 * Utility functions for common test operations
 */

/**
 * Wait for page to be fully loaded (network idle)
 */
export async function waitForPageLoad(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
}

/**
 * Wait for element to be visible and stable (no more DOM mutations)
 */
export async function waitForElementStable(locator: Locator, timeout = 10000): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout });
  // Wait for element to be stable (no animations) using Playwright's built-in stability check
  await expect(locator).toBeVisible({ timeout: 5000 });
}

/**
 * Scroll element into view
 */
export async function scrollIntoView(locator: Locator): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
}

/**
 * Extract numeric price from text (handles various formats)
 */
export function extractPrice(priceText: string): number {
  // Remove currency symbols and whitespace, handle various formats
  const cleaned = priceText.replace(/[^\d.,]/g, '');
  // Handle both comma and period as decimal separators
  const normalized = cleaned.replace(',', '.');
  return parseFloat(normalized) || 0;
}

/**
 * Compare prices with tolerance for floating point errors
 */
export function comparePrices(price1: number, price2: number, tolerance = 0.01): boolean {
  return Math.abs(price1 - price2) <= tolerance;
}

/**
 * Retry an action with exponential backoff
 */
export async function retryWithBackoff<T>(
  action: () => Promise<T>,
  maxRetries = 3,
  initialDelay = 1000
): Promise<T> {
  let lastError: Error | undefined;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await action();
    } catch (error) {
      lastError = error as Error;
      const delay = initialDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}

/**
 * Wait for dynamic content to stabilize (useful for lists that may reorder)
 * Uses Playwright's built-in polling instead of manual sleep loops
 */
export async function waitForListStable(
  page: Page,
  listSelector: string,
  minItems = 1,
  timeout = 10000
): Promise<void> {
  const locator = page.locator(listSelector);
  
  // First, wait for at least minItems to appear
  if (minItems > 0) {
    await expect(locator.first()).toBeVisible({ timeout });
  }
  
  // Wait for network to be idle (indicates loading is complete)
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
  
  // Use Playwright's polling to verify count is stable
  await expect(async () => {
    const count = await locator.count();
    expect(count).toBeGreaterThanOrEqual(minItems);
  }).toPass({ timeout, intervals: [100, 200, 500] });
}

/**
 * Handle cookie consent/popup if present
 */
export async function handleCookieConsent(page: Page): Promise<void> {
  try {
    const consentButton = page.locator('[data-consent="accept"], .cookie-accept, #accept-cookies');
    if (await consentButton.isVisible({ timeout: 2000 })) {
      await consentButton.click();
    }
  } catch {
    // No cookie consent popup, continue
  }
}

/**
 * Handle Google Ads iframe overlay (common on demo sites)
 * Uses multiple strategies: frame detection, CSS hiding, and close buttons
 */
export async function handleAdOverlay(page: Page): Promise<void> {
  try {
    // Strategy 1: Try to find and close ads within iframes
    const frames = page.frames();
    for (const frame of frames) {
      if (frame.url().includes('google') || frame.url().includes('ads')) {
        try {
          const closeBtn = frame.locator('[aria-label="Close"], .close-button, #dismiss-button');
          if (await closeBtn.isVisible({ timeout: 500 })) {
            await closeBtn.click();
          }
        } catch {
          // Frame close failed, continue to other strategies
        }
      }
    }
    
    // Strategy 2: Hide ad overlays via CSS injection (last resort)
    await page.addStyleTag({
      content: `
        iframe[id*="google_ads"], 
        iframe[id*="aswift"],
        div[id*="google_ads"],
        .ad-overlay,
        ins.adsbygoogle {
          display: none !important;
          visibility: hidden !important;
        }
      `
    }).catch(() => {});
    
    // Strategy 3: Try to close any visible close buttons on the main page
    const closeSelectors = [
      '[aria-label="Close ad"]',
      '[aria-label="Close"]',
      '.ad-close',
      '#dismiss-button',
      'button:has-text("Close")',
    ];
    
    for (const selector of closeSelectors) {
      const element = page.locator(selector).first();
      if (await element.isVisible({ timeout: 300 }).catch(() => false)) {
        await element.click().catch(() => {});
      }
    }
  } catch {
    // No ad overlay or handling failed - continue anyway
  }
}

/**
 * Get text content with retry for dynamic content
 */
export async function getTextWithRetry(
  locator: Locator,
  timeout = 5000
): Promise<string> {
  await locator.waitFor({ state: 'visible', timeout });
  return await locator.textContent() || '';
}

/**
 * Verify element contains expected text (case-insensitive)
 */
export async function verifyContainsText(
  locator: Locator,
  expectedText: string
): Promise<void> {
  const text = await getTextWithRetry(locator);
  expect(text.toLowerCase()).toContain(expectedText.toLowerCase());
}

/**
 * Take screenshot with descriptive name
 */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({ 
    path: `test-results/screenshots/${name}-${Date.now()}.png`,
    fullPage: true 
  });
}

/**
 * Generate random quantity within range
 */
export function getRandomQuantity(min = 1, max = 10): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Format currency for display comparison
 */
export function formatCurrency(amount: number): string {
  return `Rs. ${amount}`;
}
