import BottomSheet from 'Components/BottomSheet/BottomSheet';
import CustomButton from 'Components/CustomButton/CustomButton';
import EditSpendForm from 'Components/DiscretionarySpendForm/EditSpendForm';
import Tabs from 'Components/Tabs/Tabs';
import TripExpenseList from 'Components/TripExpenseList/TripExpenseList';
import createContentGetter from 'Content/createContentGetter';
import { Dispatch, SetStateAction, useState } from 'react';
import { DiscretionarySpendTransaction, Trip } from '@spend-watcher/contract';
import { TripPanelState } from '../TripDetailsPanel';
import TripSummary from '../TripSummary/TripSummary';
import styles from './TripDetails.module.css';

enum TripDetailsTab {
  summary = 'summary',
  transactions = 'transactions',
}

type TripDetailsPropTypes = {
  trip: Trip;
  dateLabel: string;
  setPanelState: Dispatch<SetStateAction<TripPanelState>>;
  onClose: () => void;
};

export default function TripDetails({ trip, dateLabel, setPanelState, onClose }: TripDetailsPropTypes) {
  const [selectedTab, setSelectedTab] = useState(TripDetailsTab.summary);
  const [transactionToEdit, setTransactionToEdit] = useState<DiscretionarySpendTransaction>();
  const getContent = createContentGetter('trips');

  if (transactionToEdit) {
    return (
      <EditSpendForm
        transactionToEdit={transactionToEdit}
        onCancel={() => {
          setTransactionToEdit(undefined);
        }}
        onSubmit={() => {
          setTransactionToEdit(undefined);
        }}
      />
    );
  }

  return (
    <>
      <div className={styles.datesHeading}>{getContent('dates')}</div>
      <div className={styles.dateLabel}>{dateLabel}</div>
      <Tabs
        accessibleLabel={getContent('detailsTabs')}
        tabs={[
          { value: TripDetailsTab.summary, label: getContent('summaryTab') },
          { value: TripDetailsTab.transactions, label: getContent('transactionsTab') },
        ]}
        selectedTab={selectedTab}
        onTabSelect={setSelectedTab}
      >
        {selectedTab === TripDetailsTab.summary ? (
          <TripSummary tripId={trip.tripId} />
        ) : (
          <TripExpenseList tripId={trip.tripId} setTransactionToEdit={setTransactionToEdit} />
        )}
      </Tabs>
      <BottomSheet>
        <CustomButton layout="full-width" variant="secondary" onClick={onClose}>
          {getContent('close')}
        </CustomButton>
        <CustomButton
          layout="full-width"
          variant="primary"
          onClick={() => setPanelState(TripPanelState.editTripDetails)}
        >
          {getContent('editTripDetails')}
        </CustomButton>
      </BottomSheet>
    </>
  );
}
