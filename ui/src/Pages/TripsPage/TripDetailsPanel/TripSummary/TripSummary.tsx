import { useQuery } from '@tanstack/react-query';
import AlertMessage from 'Components/AlertMessage/AlertMessage';
import Currency from 'Components/Currency/Currency';
import SpendingCategoryIcon from 'Components/Shared/Icons/SpendingCategoryIcon';
import SkeletonLoader from 'Components/Shared/SkeletonLoader/SkeletonLoader';
import createContentGetter from 'Content/createContentGetter';
import { tripExpensesQueryOptions } from 'queryOptions/tripExpensesQueryOptions';
import { SpendingCategory, TripLinkedExpensesResponse } from '@spend-watcher/contract';
import styles from './TripSummary.module.css';

const SKELETON_KEYS = Array.from({ length: 5 }, (_, i) => `trip-summary-skeleton-${i}`);

type TripSummaryPropTypes = {
  tripId: string;
};

function getCategoryTotals(expenseList: TripLinkedExpensesResponse['expenseList']) {
  const totals = new Map<SpendingCategory, number>();
  for (const { category, amountSpent } of expenseList) {
    totals.set(category, (totals.get(category) ?? 0) + amountSpent);
  }

  return [...totals].sort(([, totalA], [, totalB]) => totalB - totalA);
}

export default function TripSummary({ tripId }: TripSummaryPropTypes) {
  const getContent = createContentGetter('trips');
  const getCategoryLabel = createContentGetter('SPENDING_CATEGORIES');
  const { data, isLoading, isFetching, isError } = useQuery(tripExpensesQueryOptions(tripId));
  const categoryTotals = getCategoryTotals(data?.expenseList ?? []);

  if (isLoading || isFetching) {
    return (
      <div className={styles.categoryList}>
        {SKELETON_KEYS.map((key) => (
          <SkeletonLoader key={key} style={{ height: 36, marginBottom: 0 }} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <AlertMessage
        variant="error"
        title={getContent('linkedTransactionsErrorTitle')}
        message={getContent('linkedTransactionsErrorMessage')}
      />
    );
  }

  if (categoryTotals.length === 0) {
    return (
      <AlertMessage
        variant="info"
        title={getContent('linkedTransactionsEmptyTitle')}
        message={getContent('linkedTransactionsEmptyMessage')}
      />
    );
  }

  return (
    <ul className={`${styles.categoryList} background-secondary-elevation-low`}>
      {categoryTotals.map(([category, total]) => (
        <li key={category} className={styles.categoryRow}>
          <SpendingCategoryIcon category={category} size={36} />
          <span className={styles.categoryLabel}>{getCategoryLabel(category)}</span>
          <Currency amount={-total} isGainLoss />
        </li>
      ))}
    </ul>
  );
}
