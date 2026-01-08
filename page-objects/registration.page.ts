import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { UserRegistrationData } from '../types';

/**
 * Registration Page Object (Account Information form)
 */
export class RegistrationPage extends BasePage {
  // Form container
  readonly registrationForm: Locator;
  readonly pageHeader: Locator;
  
  // Title selection
  readonly titleMr: Locator;
  readonly titleMrs: Locator;
  
  // Account Information
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly daySelect: Locator;
  readonly monthSelect: Locator;
  readonly yearSelect: Locator;
  
  // Checkboxes
  readonly newsletterCheckbox: Locator;
  readonly specialOffersCheckbox: Locator;
  
  // Address Information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly addressInput: Locator;
  readonly address2Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileNumberInput: Locator;
  
  // Submit button
  readonly createAccountButton: Locator;
  
  // Success page elements
  readonly accountCreatedMessage: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    
    this.registrationForm = page.locator('form[action="/signup"]');
    this.pageHeader = page.locator('h2 b:has-text("Enter Account Information")');
    
    // Title radio buttons
    this.titleMr = page.locator('#id_gender1');
    this.titleMrs = page.locator('#id_gender2');
    
    // Account info
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.daySelect = page.locator('#days');
    this.monthSelect = page.locator('#months');
    this.yearSelect = page.locator('#years');
    
    // Checkboxes
    this.newsletterCheckbox = page.locator('#newsletter');
    this.specialOffersCheckbox = page.locator('#optin');
    
    // Address info
    this.firstNameInput = page.locator('#first_name');
    this.lastNameInput = page.locator('#last_name');
    this.companyInput = page.locator('#company');
    this.addressInput = page.locator('#address1');
    this.address2Input = page.locator('#address2');
    this.countrySelect = page.locator('#country');
    this.stateInput = page.locator('#state');
    this.cityInput = page.locator('#city');
    this.zipcodeInput = page.locator('#zipcode');
    this.mobileNumberInput = page.locator('#mobile_number');
    
    // Submit
    this.createAccountButton = page.locator('button[data-qa="create-account"]');
    
    // Success elements
    this.accountCreatedMessage = page.locator('h2[data-qa="account-created"]');
    this.continueButton = page.locator('a[data-qa="continue-button"]');
  }

  /**
   * Verify registration page is displayed
   */
  async verifyRegistrationPageDisplayed(): Promise<void> {
    await expect(this.pageHeader).toBeVisible();
    await expect(this.registrationForm).toBeVisible();
  }

  /**
   * Fill the complete registration form
   */
  async fillRegistrationForm(data: UserRegistrationData): Promise<void> {
    // Select title
    if (data.title === 'Mr') {
      await this.titleMr.check();
    } else {
      await this.titleMrs.check();
    }
    
    // Name should be pre-filled from signup form
    // But we can clear and re-enter if needed
    const currentName = await this.nameInput.inputValue();
    if (!currentName || currentName !== data.name) {
      await this.nameInput.fill(data.name);
    }
    
    // Password
    await this.passwordInput.fill(data.password);
    
    // Date of birth
    await this.daySelect.selectOption(data.birthDay);
    await this.monthSelect.selectOption(data.birthMonth);
    await this.yearSelect.selectOption(data.birthYear);
    
    // Checkboxes (optional)
    await this.newsletterCheckbox.check();
    await this.specialOffersCheckbox.check();
    
    // Address information
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    if (data.company) {
      await this.companyInput.fill(data.company);
    }
    await this.addressInput.fill(data.address);
    if (data.address2) {
      await this.address2Input.fill(data.address2);
    }
    await this.countrySelect.selectOption(data.country);
    await this.stateInput.fill(data.state);
    await this.cityInput.fill(data.city);
    await this.zipcodeInput.fill(data.zipcode);
    await this.mobileNumberInput.fill(data.mobileNumber);
  }

  /**
   * Submit the registration form
   */
  async submitRegistration(): Promise<void> {
    await this.createAccountButton.click();
  }

  /**
   * Complete registration and verify success
   */
  async completeRegistration(data: UserRegistrationData): Promise<void> {
    await this.fillRegistrationForm(data);
    await this.submitRegistration();
    await this.verifyAccountCreated();
  }

  /**
   * Verify account was created successfully
   */
  async verifyAccountCreated(): Promise<void> {
    await expect(this.accountCreatedMessage).toBeVisible();
    await expect(this.accountCreatedMessage).toContainText('Account Created!');
  }

  /**
   * Click continue after account creation
   */
  async clickContinue(): Promise<void> {
    await this.continueButton.click();
    await this.handleOverlays();
  }

  /**
   * Get email input value (should be pre-filled and disabled)
   */
  async getPrefilledEmail(): Promise<string> {
    return await this.emailInput.inputValue();
  }

  /**
   * Get name input value (should be pre-filled from signup)
   */
  async getPrefilledName(): Promise<string> {
    return await this.nameInput.inputValue();
  }

  /**
   * Check if password field shows validation error (empty)
   */
  async isPasswordRequired(): Promise<boolean> {
    await this.submitRegistration();
    // The form should not submit with empty password
    // Check if we're still on the same page
    return this.page.url().includes('/signup');
  }

  /**
   * Fill only required fields for quick registration
   */
  async fillRequiredFields(data: Partial<UserRegistrationData>): Promise<void> {
    if (data.title === 'Mrs') {
      await this.titleMrs.check();
    } else {
      await this.titleMr.check();
    }
    
    if (data.password) await this.passwordInput.fill(data.password);
    if (data.firstName) await this.firstNameInput.fill(data.firstName);
    if (data.lastName) await this.lastNameInput.fill(data.lastName);
    if (data.address) await this.addressInput.fill(data.address);
    if (data.country) await this.countrySelect.selectOption(data.country);
    if (data.state) await this.stateInput.fill(data.state);
    if (data.city) await this.cityInput.fill(data.city);
    if (data.zipcode) await this.zipcodeInput.fill(data.zipcode);
    if (data.mobileNumber) await this.mobileNumberInput.fill(data.mobileNumber);
  }

  /**
   * Verify validation message for required field
   */
  async verifyRequiredFieldValidation(): Promise<void> {
    // Clear a required field and try to submit
    await this.firstNameInput.clear();
    await this.submitRegistration();
    
    // Browser's native validation should prevent submission
    // We verify by checking we're still on signup page
    expect(this.page.url()).toContain('/signup');
  }
}
