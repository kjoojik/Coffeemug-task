import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { UserCredentials } from '../types';

/**
 * Login Page Object
 */
export class LoginPage extends BasePage {
  // Login form elements
  readonly loginForm: Locator;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly loginErrorMessage: Locator;
  readonly loginHeader: Locator;

  // Signup form elements
  readonly signupForm: Locator;
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly signupErrorMessage: Locator;
  readonly signupHeader: Locator;

  constructor(page: Page) {
    super(page);
    
    // Login form
    this.loginForm = page.locator('.login-form');
    this.loginEmailInput = page.locator('form[action="/login"] input[data-qa="login-email"]');
    this.loginPasswordInput = page.locator('form[action="/login"] input[data-qa="login-password"]');
    this.loginButton = page.locator('button[data-qa="login-button"]');
    this.loginErrorMessage = page.locator('form[action="/login"] p[style*="color: red"]');
    this.loginHeader = page.locator('h2:has-text("Login to your account")');

    // Signup form
    this.signupForm = page.locator('.signup-form');
    this.signupNameInput = page.locator('input[data-qa="signup-name"]');
    this.signupEmailInput = page.locator('input[data-qa="signup-email"]');
    this.signupButton = page.locator('button[data-qa="signup-button"]');
    this.signupErrorMessage = page.locator('form[action="/signup"] p[style*="color: red"]');
    this.signupHeader = page.locator('h2:has-text("New User Signup!")');
  }

  /**
   * Navigate to login page
   */
  async navigate(): Promise<void> {
    await this.goto('/login');
    await this.waitForLoad();
  }

  /**
   * Verify login page is displayed
   */
  async verifyLoginPageDisplayed(): Promise<void> {
    await expect(this.loginHeader).toBeVisible();
    await expect(this.signupHeader).toBeVisible();
  }

  /**
   * Login with credentials
   */
  async login(credentials: UserCredentials): Promise<void> {
    await this.loginEmailInput.fill(credentials.email);
    await this.loginPasswordInput.fill(credentials.password);
    await this.loginButton.click();
  }

  /**
   * Login and verify success
   */
  async loginAndVerify(credentials: UserCredentials): Promise<void> {
    await this.login(credentials);
    await this.page.waitForURL('/');
    await expect(this.loggedInUser).toBeVisible();
  }

  /**
   * Login with invalid credentials and verify error
   */
  async loginWithInvalidCredentials(credentials: UserCredentials): Promise<void> {
    await this.login(credentials);
    await expect(this.loginErrorMessage).toBeVisible();
    await expect(this.loginErrorMessage).toContainText('incorrect');
  }

  /**
   * Get login error message text
   */
  async getLoginErrorMessage(): Promise<string> {
    return await this.loginErrorMessage.textContent() || '';
  }

  /**
   * Start signup process (enter name and email)
   */
  async startSignup(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
  }

  /**
   * Start signup and verify navigation to registration page
   */
  async startSignupAndVerify(name: string, email: string): Promise<void> {
    await this.startSignup(name, email);
    await this.page.waitForURL('**/signup');
  }

  /**
   * Try to signup with existing email
   */
  async signupWithExistingEmail(name: string, email: string): Promise<void> {
    await this.startSignup(name, email);
    await expect(this.signupErrorMessage).toBeVisible();
    await expect(this.signupErrorMessage).toContainText('Email Address already exist!');
  }

  /**
   * Get signup error message text
   */
  async getSignupErrorMessage(): Promise<string> {
    return await this.signupErrorMessage.textContent() || '';
  }

  /**
   * Check if login form is visible
   */
  async isLoginFormVisible(): Promise<boolean> {
    return await this.loginForm.isVisible();
  }

  /**
   * Check if signup form is visible
   */
  async isSignupFormVisible(): Promise<boolean> {
    return await this.signupForm.isVisible();
  }

  /**
   * Clear login form
   */
  async clearLoginForm(): Promise<void> {
    await this.loginEmailInput.clear();
    await this.loginPasswordInput.clear();
  }

  /**
   * Clear signup form
   */
  async clearSignupForm(): Promise<void> {
    await this.signupNameInput.clear();
    await this.signupEmailInput.clear();
  }
}
