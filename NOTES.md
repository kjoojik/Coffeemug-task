# Design Decisions, Assumptions, and Known Limitations

## 🎯 Key Design Decisions

### 1. Framework Selection: Playwright over Cypress

**Decision:** Use Playwright with TypeScript instead of Cypress.

**Rationale:**
- **Native TypeScript support**: Playwright has first-class TypeScript integration without additional configuration
- **Multi-browser testing**: Built-in support for Chromium, Firefox, and WebKit
- **Better async handling**: Native Promise-based API aligns well with modern JavaScript
- **Parallel execution**: True parallelism at the test level with isolated browser contexts
- **Auto-waiting**: Intelligent waiting for elements reduces flaky tests
- **Mobile viewport testing**: Easy configuration for responsive testing
- **Network interception**: Powerful request/response mocking capabilities

### 2. Target Demo Site: Automation Exercise

**Decision:** Use https://automationexercise.com as the target e-commerce site.

**Rationale:**
- Publicly accessible without authentication requirements
- Includes all required features: registration, login, search, categories, cart, checkout
- Stable and consistently available
- Representative of real e-commerce site structure
- No rate limiting or CAPTCHA challenges

### 3. Page Object Model (POM) Architecture

**Decision:** Implement strict Page Object Model pattern with base class inheritance.

**Rationale:**
- **Maintainability**: Element selectors centralized in one location per page
- **Reusability**: Common actions (navigate, wait, verify) defined once in base class
- **Readability**: Tests read like user stories, hiding implementation details
- **Scalability**: Easy to add new pages or modify existing ones without affecting tests

### 4. Test Data Generation Strategy

**Decision:** Generate unique test data for each test run using timestamps and random strings.

**Rationale:**
- Prevents conflicts between parallel test executions
- Avoids "email already exists" errors in registration tests
- Each test is isolated and doesn't depend on previous test state
- Supports repeated test runs without manual cleanup

### 5. Fixture-Based Dependency Injection

**Decision:** Use Playwright's fixture system for page objects and test data.

**Rationale:**
- Clean separation of test setup from test logic
- Automatic cleanup after tests
- Easy to extend with new fixtures
- Supports both per-test and per-worker scoping

### 6. Test Organization by Feature

**Decision:** Organize tests by feature domain rather than by page.

```
tests/
├── auth/              # User-related flows
├── product-discovery/ # Browsing and searching
├── cart/              # Cart operations
└── e2e/               # Cross-cutting flows
```

**Rationale:**
- Maps to user journeys and business features
- Easier to identify coverage gaps
- Supports team ownership by feature area
- Facilitates selective test execution

## 📝 Assumptions

### Environment Assumptions
1. Tests run against the public demo site (no VPN or special access required)
2. Demo site structure remains stable (selectors may need updates if site changes)
3. Node.js 18+ is available in the execution environment
4. Tests have unrestricted network access to automationexercise.com

### Functional Assumptions
1. **Registration**: Each test creates a new unique user; no pre-seeded test accounts
2. **Session**: Browser cookies/localStorage are used for session management
3. **Cart**: Cart state persists in server-side session (not just localStorage)
4. **Checkout**: Payment form accepts test card data without actual processing
5. **Coupons**: The demo site may not have coupon functionality enabled

### Performance Assumptions
1. Network latency is reasonable (< 5 second responses)
2. No concurrent heavy load on the demo site
3. Tests may be slower on first run (browser download, cold start)

## ⚠️ Known Limitations

### 1. Coupon/Discount Feature
The Automation Exercise demo site does not appear to have a publicly accessible coupon/promo code feature. The coupon tests are structured to:
- Detect if coupon functionality exists
- Skip tests gracefully if not available
- Document expected behavior for reference

**Impact:** Coupon tests will skip rather than fail on the current demo site.

### 2. Quantity Modification in Cart
The demo site does not support changing quantity after items are added to cart (only at add-time). Tests accommodate this by:
- Setting quantity before adding to cart
- Testing removal rather than quantity changes
- Verifying initial quantity is correct

### 3. Ad Overlays and Popups
The demo site occasionally shows Google Ads that can interfere with element interactions. Mitigations:
- `handleAdOverlay()` helper function attempts to close/dismiss ads
- Extra wait times after navigation
- Retry logic for critical interactions

### 4. Test Data Cleanup
User accounts created during tests are not automatically deleted (no API endpoint available). Considerations:
- Unique emails prevent conflicts
- Demo site may periodically reset data
- No cleanup hook implemented

### 5. Price Range Filter
The Automation Exercise demo site does not have a traditional price range slider/filter UI element. To address the PDF requirement for "range-based filtering", we implemented the following approach:

1. **Detection**: Tests first check if a price range UI exists (slider, min/max inputs)
2. **Graceful Skip**: If no range UI is found, tests skip with an explanatory message
3. **Alternative Verification**: We apply available filters (brand/category) and then **verify that resulting products fall within expected price ranges** via assertions
4. **Price Bounds Checking**: Tests verify prices are positive and within reasonable bounds

This approach demonstrates range-based filtering concepts even without a dedicated UI slider, showing how to validate price constraints programmatically.

### 6. Rate Limiting
Heavy parallel test execution may trigger rate limiting. Mitigations:
- Sequential execution recommended for CI
- Configurable worker count in playwright.config.ts
- Retry logic with exponential backoff

## 🚫 What Was NOT Implemented (Deliberate Omission)

### Real Payment Processing Tests

**Decision:** Not implemented real payment gateway integration tests.

**Why:**
1. **Security**: Real payment tests require secure handling of credentials
2. **Cost**: Each test execution would incur transaction costs
3. **Scope**: Demo site uses fake payment processing
4. **Complexity**: Would require sandbox environment setup with payment provider
5. **Risk**: Accidental real charges or fraud detection triggers

**What was done instead:**
- Tests verify the payment form is displayed correctly
- Form field validation is tested
- Test card numbers are used (4242...)
- Order confirmation flow is verified

**Future Consideration:** For production testing, implement against a dedicated payment sandbox (e.g., Stripe Test Mode) with proper secrets management.

## 🔧 Implementation Notes

### Stability Improvements
To reduce test flakiness, the following patterns are used instead of arbitrary `waitForTimeout()`:
- **Element visibility**: `expect(locator).toBeVisible()` instead of sleep
- **Count assertions**: `expect(locator).toHaveCount(n)` for list changes
- **Network idle**: `page.waitForLoadState('networkidle')` after navigation/mutations
- **Polling assertions**: `expect().toPass()` with intervals for eventual consistency
- **HTML5 validation**: `element.validity.valid` for form validation state

### Ad Overlay Handling
Multiple strategies are employed to handle Google Ads overlays:
1. Frame detection and close button interaction
2. CSS injection to hide ad elements
3. Fallback close button detection on main page

## 🔧 Future Improvements

### Short-term
- [ ] Add visual regression testing
- [ ] Implement API tests for data setup
- [ ] Add performance metrics collection
- [ ] Create data cleanup utility

### Medium-term
- [ ] CI/CD pipeline integration (GitHub Actions)
- [ ] Cross-browser test matrix in CI
- [ ] Test result dashboard integration
- [ ] Slack/Teams notifications for failures

### Long-term
- [ ] Implement against real e-commerce platform
- [ ] Add accessibility (a11y) tests
- [ ] Mobile device testing (real devices via cloud)
- [ ] Load testing integration

## 📚 References

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
- [Automation Exercise Site](https://automationexercise.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
