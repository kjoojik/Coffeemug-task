# E-commerce Website Testing Suite

A comprehensive end-to-end testing framework for e-commerce websites using **TypeScript** and **Playwright**.

## 🎯 Overview

This test suite validates key e-commerce flows including:
- User Registration & Authentication
- Product Discovery (Search, Filter, Browse)
- Shopping Cart Operations
- Checkout Process
- Coupon/Discount Handling

The tests are designed to run against the [Automation Exercise](https://automationexercise.com) demo e-commerce site.

## 📋 Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-test-suite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install
   ```

## 🧪 Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests with UI Mode
```bash
npm run test:ui
```

### Run Tests in Headed Mode (visible browser)
```bash
npm run test:headed
```

### Run Tests in Debug Mode
```bash
npm run test:debug
```

### Run Specific Test Suites

```bash
# Authentication tests (registration, login, session)
npm run test:auth

# Product discovery tests (search, filter, browse)
npm run test:product

# Cart tests (add to cart, mutations, coupons)
npm run test:cart

# End-to-end flow tests
npm run test:e2e
```

### Run a Single Test File
```bash
npx playwright test tests/auth/registration.spec.ts
```

### Run Tests with Specific Browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## 📊 Test Reports

After running tests, view the HTML report:
```bash
npm run report
```

Test artifacts (screenshots, videos, traces) are saved in the `test-results/` directory.

## 📁 Project Structure

```
├── tests/
│   ├── auth/
│   │   ├── registration.spec.ts    # User registration tests
│   │   └── login-session.spec.ts   # Login & session tests
│   ├── product-discovery/
│   │   ├── search-filter.spec.ts   # Search & filter tests
│   │   └── browse-category.spec.ts # Browse & category tests
│   ├── cart/
│   │   ├── add-to-cart.spec.ts     # Add to cart tests
│   │   ├── cart-mutations.spec.ts  # Cart update/remove tests
│   │   └── coupon-discount.spec.ts # Coupon handling tests
│   └── e2e/
│       └── full-purchase-flow.spec.ts # Complete flow tests
├── page-objects/
│   ├── base.page.ts          # Base page with common methods
│   ├── home.page.ts          # Home page interactions
│   ├── login.page.ts         # Login/signup page
│   ├── registration.page.ts  # Registration form page
│   ├── products.page.ts      # Products listing page
│   ├── product-detail.page.ts # Product detail page
│   ├── cart.page.ts          # Shopping cart page
│   ├── checkout.page.ts      # Checkout page
│   └── index.ts              # Exports all page objects
├── fixtures/
│   └── test-fixtures.ts      # Custom test fixtures
├── utils/
│   ├── test-data.ts          # Test data generators
│   └── helpers.ts            # Utility functions
├── types/
│   └── index.ts              # TypeScript interfaces
├── playwright.config.ts      # Playwright configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies & scripts
├── README.md                 # This file
└── NOTES.md                  # Design decisions & notes
```

## 🏗️ Architecture

### Page Object Model (POM)
The test suite uses the Page Object Model pattern for maintainability:
- Each page has a dedicated class encapsulating its elements and actions
- Base page provides common functionality (navigation, overlays, session checks)
- Page objects are injected via Playwright fixtures

### Test Fixtures
Custom fixtures extend Playwright's base fixtures to provide:
- Pre-initialized page objects
- Generated test data (unique emails, user data)
- Common setup/teardown operations

### Test Data Generation
- Unique identifiers generated for each test run
- Prevents conflicts between parallel tests
- Supports environment variable overrides

## ⚙️ Configuration

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `TEST_USER_EMAIL` | Pre-existing test user email | - |
| `TEST_USER_PASSWORD` | Pre-existing test user password | - |
| `CI` | Running in CI environment | - |

### Browser Configuration
Edit `playwright.config.ts` to customize:
- Default viewport size
- Timeouts
- Browser projects
- Screenshot/video capture
- Retry settings

## 🔍 Test Coverage

### Scenario 1: User Registration
- ✅ Register with valid data
- ✅ Verify email/name prefill from signup
- ✅ Validate existing email error
- ✅ Required field validation
- ✅ Post-registration navigation

### Scenario 2: Login / Session
- ✅ Login with valid credentials
- ✅ Invalid credentials error
- ✅ Session persistence after refresh
- ✅ Logout functionality
- ✅ Cart persistence with session

### Scenario 3: Product Discovery (Search + Filter)
- ✅ Search functionality
- ✅ Brand filtering
- ✅ Category filtering
- ✅ Zero results handling
- ✅ Async loading handling

### Scenario 4: Product Discovery (Browse / Category)
- ✅ Featured products browsing
- ✅ Category navigation
- ✅ Brand navigation
- ✅ Product detail page access
- ✅ Multiple navigation paths

### Scenario 5: Add to Cart
- ✅ Add from products page
- ✅ Add from product detail page
- ✅ Add with custom quantity
- ✅ Multiple products
- ✅ Cart persistence

### Scenario 6: Cart Mutations
- ✅ Remove items
- ✅ Total recalculation
- ✅ Clear cart
- ✅ UI updates

### Scenario 7: Coupon / Discount
- ✅ Coupon input detection
- ✅ Invalid code handling
- ✅ (Conditional) Valid code application

## 🤝 Contributing

1. Create a feature branch
2. Write tests following existing patterns
3. Ensure all tests pass
4. Submit a Pull Request

## 📝 License

MIT
