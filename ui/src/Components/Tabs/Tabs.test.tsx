import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders, screen } from 'test/testUtils';
import Tabs from './Tabs';

function TabsHarness() {
  const [selectedTab, setSelectedTab] = useState('first');

  return (
    <Tabs
      accessibleLabel="Example"
      tabs={[
        { value: 'first', label: 'First' },
        { value: 'second', label: 'Second' },
        { value: 'third', label: 'Third' },
      ]}
      selectedTab={selectedTab}
      onTabSelect={setSelectedTab}
    >
      {`${selectedTab} content`}
    </Tabs>
  );
}

describe('Tabs', () => {
  it('names the panel after the selected tab and swaps both on click', async () => {
    const { user } = renderWithProviders(<TabsHarness />);

    expect(screen.getByRole('tablist', { name: 'Example' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('First');
    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveTextContent('first content');

    await user.click(screen.getByRole('tab', { name: 'Second' }));

    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Second');
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toHaveTextContent('second content');
  });

  it('moves selection and focus with the arrow keys, wrapping at both ends', async () => {
    const { user } = renderWithProviders(<TabsHarness />);

    await user.tab();
    expect(screen.getByRole('tab', { name: 'First' })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Third', selected: true })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'First', selected: true })).toHaveFocus();
  });

  it('is a single stop in the tab order', async () => {
    const { user } = renderWithProviders(<TabsHarness />);

    await user.tab();
    await user.tab();

    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });
});
