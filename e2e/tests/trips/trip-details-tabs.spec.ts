// spec: specs/trips.plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { getJson } from '../../src/apiHelpers';
import { post, ymd } from '../../src/seed';
import type { TripsListResponse } from '@spend-watcher/contract';

test.describe('Trip Details Panel', () => {
  test('Summary totals each category and long notes never make the transactions scroll sideways', async ({
    page,
    api,
  }) => {
    // The longest note the API accepts, in the widest letter so it overruns the desktop panel too.
    const longNote = 'W'.repeat(60);

    // 1. Link three expenses across two categories to 'Test Trip'.
    const { tripsList } = await getJson<TripsListResponse>(api, '/api/trips/list');
    const linkedTripId = tripsList[0].trip.tripId;
    for (const expense of [
      { category: 'RESTAURANTS', amountSpent: 40, note: longNote },
      { category: 'RESTAURANTS', amountSpent: 22.5, note: 'Breakfast' },
      { category: 'AIRFARE', amountSpent: 310, note: 'Flight' },
    ]) {
      await post(api, '/api/spending/discretionary/add', { ...expense, spentDate: ymd(new Date()), linkedTripId });
    }

    // 2. Open 'Test Trip' details. The 'Summary' tab is selected and totals each category.
    await page.goto('/trips');
    await page.getByRole('button', { name: 'Details' }).click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByRole('tab', { name: 'Summary', selected: true })).toBeVisible();
    await expect(panel.getByRole('listitem')).toHaveText([/Airfare\s*-\$310\.00/, /Dining out\s*-\$62\.50/]);

    // 3. Switch to 'Transactions'. Every linked expense is listed.
    await panel.getByRole('tab', { name: 'Transactions' }).click();
    await expect(panel.getByRole('tabpanel').getByRole('button')).toHaveCount(3);

    // 4. The long note is cut short rather than widening the panel and pushing its amount off screen.
    await expect(panel.getByText('-$40.00')).toBeInViewport();
    const { scrollWidth, clientWidth } = await panel
      .locator('[class*="scrollableArea"]')
      .evaluate(({ scrollWidth, clientWidth }) => ({ scrollWidth, clientWidth }));
    expect(scrollWidth).toBe(clientWidth);
  });
});
