import clsx from 'clsx';
import { KeyboardEvent, ReactNode, useId } from 'react';
import styles from './Tabs.module.css';

type TabsPropTypes<TabValue extends string> = {
  accessibleLabel: string;
  tabs: { value: TabValue; label: string }[];
  selectedTab: TabValue;
  onTabSelect: (tab: TabValue) => void;
  children: ReactNode;
};

export default function Tabs<TabValue extends string>({
  accessibleLabel,
  tabs,
  selectedTab,
  onTabSelect,
  children,
}: TabsPropTypes<TabValue>) {
  const baseId = useId();
  const panelId = `${baseId}-panel`;

  function getTabId(tab: TabValue) {
    return `${baseId}-${tab}`;
  }

  function handleKeyDown({ key }: KeyboardEvent) {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') {
      return;
    }

    const selectedIndex = tabs.findIndex((tab) => tab.value === selectedTab);
    const nextTab = tabs.at((selectedIndex + (key === 'ArrowRight' ? 1 : -1)) % tabs.length);
    if (!nextTab) {
      return;
    }

    onTabSelect(nextTab.value);
    document.getElementById(getTabId(nextTab.value))?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={accessibleLabel} className={styles.tabList} onKeyDown={handleKeyDown}>
        {tabs.map(({ value, label }) => {
          const isSelected = value === selectedTab;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              id={getTabId(value)}
              aria-selected={isSelected}
              aria-controls={panelId}
              // Arrow keys move between tabs, so the group only needs one stop in the tab order.
              tabIndex={isSelected ? 0 : -1}
              className={clsx(styles.tab, isSelected && styles.selectedTab)}
              onClick={() => onTabSelect(value)}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={getTabId(selectedTab)} tabIndex={0}>
        {children}
      </div>
    </>
  );
}
