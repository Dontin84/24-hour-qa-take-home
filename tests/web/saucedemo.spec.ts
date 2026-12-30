import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

// Public Sauce Demo credentials (no secrets required)
const STANDARD_USER = 'standard_user';
const LOCKED_OUT_USER = 'locked_out_user';
const DEMO_PASSWORD = 'secret_sauce';

test.describe('Sauce Demo — Web E2E Suite', () => {
  test('WEB-01: happy path login, sort low-to-high, add to cart, and complete checkout', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(STANDARD_USER, DEMO_PASSWORD);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getPrices();
    const sortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sortedPrices);

    await inventoryPage.addProductToCartBySlug('sauce-labs-onesie');
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerInfo('Alex', 'Tester', '94107');
    await checkoutPage.submitInfo();
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);

    await checkoutPage.finishOrder();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('WEB-02: negative — locked out user cannot log in', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(LOCKED_OUT_USER, DEMO_PASSWORD);

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText('Sorry, this user has been locked out.');
  });

  test('WEB-03: negative — checkout rejects missing required first name', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(STANDARD_USER, DEMO_PASSWORD);
    await inventoryPage.addProductToCartBySlug('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.submitInfo();
    await expect(checkoutPage.errorBanner).toBeVisible();
    await expect(checkoutPage.errorBanner).toHaveText('Error: First Name is required');
  });

  test('WEB-04: negative — unauthenticated direct access to /inventory.html is blocked', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto('/inventory.html');

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorBanner).toBeVisible();
    await expect(loginPage.errorBanner).toContainText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in."
    );
  });

  test('WEB-05: accessibility — login and inventory pages have zero critical axe violations', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    const loginResults = await new AxeBuilder({ page }).analyze();
    const loginCritical = loginResults.violations.filter((v) => v.impact === 'critical');

    await loginPage.login(STANDARD_USER, DEMO_PASSWORD);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    const inventoryResults = await new AxeBuilder({ page }).analyze();
    const inventoryCritical = inventoryResults.violations.filter((v) => v.impact === 'critical');

    // Log non-critical findings to aid triage and bug reporting
    const formatSummary = (violations: typeof loginResults.violations) =>
      violations.map((v) => `${v.impact?.toUpperCase()}: ${v.id} (${v.nodes.length} nodes)`);

    console.log('AXE Login Violations:', formatSummary(loginResults.violations));
    console.log('AXE Inventory Violations:', formatSummary(inventoryResults.violations));

    expect(loginCritical, `Critical axe violations on login: ${formatSummary(loginCritical).join('; ')}`).toEqual([]);
    expect(
      inventoryCritical,
      `Critical axe violations on inventory: ${formatSummary(inventoryCritical).join('; ')}`
    ).toEqual([]);
  });
});
