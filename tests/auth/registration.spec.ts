import { test, expect } from '../../fixtures/test-fixtures';
import { generateRegistrationData, invalidRegistrationData } from '../../utils/test-data';

/**
 * User Registration Tests
 * 
 * Tests cover:
 * - Successful registration with valid data
 * - Input validation scenarios
 * - Navigation after registration
 * - Duplicate email handling
 */

test.describe('User Registration', () => {
  test.describe('Successful Registration', () => {
    test('should register a new user with valid data', async ({ 
      loginPage, 
      registrationPage, 
      testUser 
    }) => {
      // Navigate to login/signup page
      await loginPage.navigate();
      await loginPage.verifyLoginPageDisplayed();
      
      // Start signup process
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      
      // Verify registration page is displayed
      await registrationPage.verifyRegistrationPageDisplayed();
      
      // Fill and submit registration form
      await registrationPage.fillRegistrationForm(testUser);
      await registrationPage.submitRegistration();
      
      // Verify account created successfully
      await registrationPage.verifyAccountCreated();
      
      // Continue to home page
      await registrationPage.clickContinue();
      
      // Verify user is logged in
      const isLoggedIn = await registrationPage.isLoggedIn();
      expect(isLoggedIn).toBeTruthy();
      
      // Verify username is displayed
      const username = await registrationPage.getLoggedInUsername();
      expect(username).toBe(testUser.name);
    });

    test('should prefill name and email from signup form', async ({ 
      loginPage, 
      registrationPage, 
      testUser 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      
      // Verify name is prefilled
      const prefilledName = await registrationPage.getPrefilledName();
      expect(prefilledName).toBe(testUser.name);
      
      // Verify email is prefilled (and usually disabled)
      const prefilledEmail = await registrationPage.getPrefilledEmail();
      expect(prefilledEmail).toBe(testUser.email);
    });

    test('should navigate to home page after successful registration', async ({ 
      loginPage, 
      registrationPage, 
      testUser,
      page
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      
      await registrationPage.completeRegistration(testUser);
      await registrationPage.clickContinue();
      
      // Verify navigated to home page
      await expect(page).toHaveURL('/');
    });
  });

  test.describe('Input Validation', () => {
    test('should show error for existing email address', async ({ 
      loginPage, 
      registrationPage, 
      testUser 
    }) => {
      // First, register a new user
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      await registrationPage.completeRegistration(testUser);
      await registrationPage.clickContinue();
      
      // Logout
      await registrationPage.logout();
      
      // Try to register with same email
      await loginPage.signupWithExistingEmail(testUser.name, testUser.email);
      
      // Verify error message
      const errorMessage = await loginPage.getSignupErrorMessage();
      expect(errorMessage.toLowerCase()).toContain('email address already exist');
    });

    test('should validate required password field', async ({ 
      loginPage, 
      registrationPage, 
      testUser,
      page
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      
      // Fill form but leave password empty
      await registrationPage.fillRequiredFields({
        ...testUser,
        password: '', // Empty password
      });
      
      // Try to submit
      await registrationPage.submitRegistration();
      
      // Form should not submit - verify using multiple checks
      // 1. URL should still contain /signup
      expect(page.url()).toContain('/signup');
      
      // 2. Check HTML5 validation state on password field
      const passwordInput = registrationPage.passwordInput;
      const isInvalid = await passwordInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
      expect(isInvalid).toBeTruthy();
    });

    test('should validate required first name field', async ({ 
      loginPage, 
      registrationPage, 
      testUser,
      page
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      
      // Fill form but leave first name empty
      const incompleteData = { ...testUser, firstName: '' };
      await registrationPage.fillRegistrationForm(incompleteData);
      
      // Clear the first name that might have been auto-filled
      const firstNameInput = page.locator('#first_name');
      await firstNameInput.clear();
      
      // Try to submit
      await registrationPage.submitRegistration();
      
      // Form should not submit - verify using multiple checks
      // 1. URL should still contain /signup
      expect(page.url()).toContain('/signup');
      
      // 2. Check HTML5 validation state on first name field
      const isInvalid = await firstNameInput.evaluate((el: HTMLInputElement) => !el.validity.valid);
      expect(isInvalid).toBeTruthy();
    });

    test('should validate email format on signup form', async ({ 
      loginPage,
      page
    }) => {
      await loginPage.navigate();
      
      const invalidEmail = invalidRegistrationData.invalidEmails[0]; // 'notanemail'
      
      // Fill in the signup form with invalid email
      await loginPage.signupNameInput.fill('Test User');
      await loginPage.signupEmailInput.fill(invalidEmail);
      
      // Check HTML5 validation state before clicking
      const emailInput = loginPage.signupEmailInput;
      const validationMessage = await emailInput.evaluate((el: HTMLInputElement) => el.validationMessage);
      
      // Should have a validation message for invalid email
      expect(validationMessage.length).toBeGreaterThan(0);
      
      // Try to submit
      await loginPage.signupButton.click();
      
      // Verify we're still on login page (form didn't submit)
      expect(page.url()).toContain('/login');
    });
  });

  test.describe('Registration Form UI', () => {
    test('should display all required form fields', async ({ 
      loginPage, 
      registrationPage, 
      uniqueEmail 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify('Test User', uniqueEmail);
      
      // Verify all major form sections are visible
      await expect(registrationPage.titleMr).toBeVisible();
      await expect(registrationPage.titleMrs).toBeVisible();
      await expect(registrationPage.passwordInput).toBeVisible();
      await expect(registrationPage.daySelect).toBeVisible();
      await expect(registrationPage.monthSelect).toBeVisible();
      await expect(registrationPage.yearSelect).toBeVisible();
      await expect(registrationPage.firstNameInput).toBeVisible();
      await expect(registrationPage.lastNameInput).toBeVisible();
      await expect(registrationPage.addressInput).toBeVisible();
      await expect(registrationPage.countrySelect).toBeVisible();
      await expect(registrationPage.stateInput).toBeVisible();
      await expect(registrationPage.cityInput).toBeVisible();
      await expect(registrationPage.zipcodeInput).toBeVisible();
      await expect(registrationPage.mobileNumberInput).toBeVisible();
      await expect(registrationPage.createAccountButton).toBeVisible();
    });

    test('should allow selection of title (Mr/Mrs)', async ({ 
      loginPage, 
      registrationPage, 
      uniqueEmail 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify('Test User', uniqueEmail);
      
      // Select Mr
      await registrationPage.titleMr.check();
      await expect(registrationPage.titleMr).toBeChecked();
      
      // Select Mrs
      await registrationPage.titleMrs.check();
      await expect(registrationPage.titleMrs).toBeChecked();
      await expect(registrationPage.titleMr).not.toBeChecked();
    });

    test('should allow newsletter and special offers subscription', async ({ 
      loginPage, 
      registrationPage, 
      uniqueEmail 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify('Test User', uniqueEmail);
      
      // Check newsletter checkbox
      await registrationPage.newsletterCheckbox.check();
      await expect(registrationPage.newsletterCheckbox).toBeChecked();
      
      // Check special offers checkbox
      await registrationPage.specialOffersCheckbox.check();
      await expect(registrationPage.specialOffersCheckbox).toBeChecked();
    });
  });

  test.describe('Post-Registration State', () => {
    test('should show logged in state after registration', async ({ 
      loginPage, 
      registrationPage, 
      testUser 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      await registrationPage.completeRegistration(testUser);
      await registrationPage.clickContinue();
      
      // Verify logged in state
      await expect(registrationPage.loggedInUser).toBeVisible();
      await expect(registrationPage.logoutLink).toBeVisible();
    });

    test('should allow logout after registration', async ({ 
      loginPage, 
      registrationPage, 
      testUser 
    }) => {
      await loginPage.navigate();
      await loginPage.startSignupAndVerify(testUser.name, testUser.email);
      await registrationPage.completeRegistration(testUser);
      await registrationPage.clickContinue();
      
      // Logout
      await registrationPage.logout();
      
      // Verify logged out
      await expect(loginPage.loginHeader).toBeVisible();
      const isLoggedIn = await registrationPage.isLoggedIn();
      expect(isLoggedIn).toBeFalsy();
    });
  });
});
