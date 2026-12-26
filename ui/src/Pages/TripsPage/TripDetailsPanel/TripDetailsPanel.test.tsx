import { describe, it, expect, vi } from 'vitest';
import { SpendingCategory, type TripLinkedExpensesResponse, type TripsListResponse } from '@spend-watcher/contract';
import { http, HttpResponse, renderWithProviders, screen, server, within } from 'test/testUtils';
import TripDetailsPanel from './TripDetailsPanel';

describe('TripDetailsPanel', () => {
  const tripEntry = {
    trip: {
      tripId: '22222222-2222-4222-8222-222222222222',
      tripName: 'Test Trip',
      startDate: '2026-06-13',
      endDate: '2026-06-17',
    },
    costTotals: {
      totalSpent: 0,
      totalDiscretionarySpent: 0,
      totalAirfareSpent: 0,
      totalLodgingSpent: 0,
    },
  } satisfies TripsListResponse['tripsList'][number];
  const trip = tripEntry.trip;
  const dateLabel = 'Jun 13th - Jun 17th, 2026';

  function renderPanel(expenses: TripLinkedExpensesResponse = { expenseList: [] }, onClose = vi.fn()) {
    server.use(http.get('*/api/trips/expenses', () => HttpResponse.json(expenses)));
    const utils = renderWithProviders(<TripDetailsPanel trip={trip} dateLabel={dateLabel} isOpen onClose={onClose} />);
    return { ...utils, onClose };
  }

  function makeExpense(
    overrides: Partial<TripLinkedExpensesResponse['expenseList'][number]>,
  ): TripLinkedExpensesResponse['expenseList'][number] {
    return {
      transactionId: 'Discretionary-1',
      amountSpent: 25,
      category: SpendingCategory.RESTAURANTS,
      note: 'Lunch',
      spentDate: '2026-06-15',
      isRecurring: false,
      linkedTripId: trip.tripId,
      ...overrides,
    };
  }

  it('opens on the Summary tab with the trip dates and footer actions', async () => {
    renderPanel();

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Test Trip' })).toBeInTheDocument();
    expect(within(dialog).getByText('Dates:')).toBeInTheDocument();
    expect(within(dialog).getByText(dateLabel)).toBeInTheDocument();
    expect(within(dialog).getByRole('tab', { name: 'Summary', selected: true })).toBeInTheDocument();
    expect(within(dialog).getByRole('tab', { name: 'Transactions', selected: false })).toBeInTheDocument();

    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Edit trip details' })).toBeInTheDocument();
  });

  it('totals each included category on the Summary tab, highest first', async () => {
    renderPanel({
      expenseList: [
        makeExpense({ transactionId: 'Discretionary-1', amountSpent: 25 }),
        makeExpense({ transactionId: 'Discretionary-2', amountSpent: 8, category: SpendingCategory.DRINKS }),
        makeExpense({ transactionId: 'Discretionary-3', amountSpent: 12.5 }),
        makeExpense({ transactionId: 'Discretionary-4', amountSpent: 300, category: SpendingCategory.AIRFARE }),
      ],
    });

    const categories = await screen.findAllByRole('listitem');
    expect(categories.map((category) => category.textContent)).toEqual([
      'Airfare-$300.00',
      'Dining out-$37.50',
      'Drinks-$8.00',
    ]);
    expect(screen.queryByText('Linked transactions')).toBeNull();
  });

  it('lists the linked transactions on the Transactions tab', async () => {
    const { user } = renderPanel({ expenseList: [makeExpense({})] });

    await user.click(await screen.findByRole('tab', { name: 'Transactions' }));

    const panel = screen.getByRole('tabpanel', { name: 'Transactions' });
    expect(within(panel).getByText('Linked transactions')).toBeInTheDocument();
    expect(await within(panel).findByText('Dining out')).toBeInTheDocument();
    expect(within(panel).getByText('Lunch')).toBeInTheDocument();
    expect(within(panel).getByText('-$25.00')).toBeInTheDocument();
  });

  it('explains that there are no linked transactions on both tabs', async () => {
    const { user } = renderPanel();
    const emptyTitle = { name: 'This trip has no linked transactions yet' };

    expect(await screen.findByRole('heading', emptyTitle)).toBeInTheDocument();
    expect(screen.getByText('Add transactions to this trip to see them here.')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Transactions' }));
    expect(await screen.findByRole('heading', emptyTitle)).toBeInTheDocument();
  });

  it('shows an error on the Summary tab when the expenses fail to load', async () => {
    server.use(http.get('*/api/trips/expenses', () => HttpResponse.json({}, { status: 500 })));
    renderWithProviders(<TripDetailsPanel trip={trip} dateLabel={dateLabel} isOpen onClose={vi.fn()} />);

    expect(await screen.findByRole('heading', { name: 'Error loading trip transactions' })).toBeInTheDocument();
  });

  it('returns to the Transactions tab after backing out of editing a transaction', async () => {
    const { user } = renderPanel({ expenseList: [makeExpense({})] });

    await user.click(await screen.findByRole('tab', { name: 'Transactions' }));
    await user.click(await screen.findByRole('button', { name: /Dining out/ }));
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('tab', { name: 'Transactions', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Dining out/ })).toBeInTheDocument();
  });

  it('invokes onClose when the Close button is clicked', async () => {
    const { user, onClose } = renderPanel();

    await user.click(await screen.findByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
