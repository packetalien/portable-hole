import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from './store';

vi.mock('./components/PaperDoll', () => ({
  PaperDoll: () => <div data-testid="paper-doll" />,
}));

describe('App', () => {
  it('renders main layout with storage tabs', async () => {
    const characters = [{ id: 1, name: 'Hero', st: 10, dx: 10, iq: 10, ht: 10 }];
    const items = [
      { id: 1, name: 'Broadsword', type: 'weapon', weight: 3, cost: 500, gurps_stats: '{"damage":"sw+1 cut"}' },
    ];
    const storages = [
      { id: 1, name: 'On Person', type: 'on_person', metadata: '{"slots":["belt","back"]}', fatigue_cost: 0 },
      { id: 2, name: 'Backpack', type: 'backpack', metadata: '{}', fatigue_cost: 0 },
    ];
    const itemLocations = [
      {
        id: 1,
        item_id: 1,
        storage_id: 1,
        slot: 'belt',
        quantity: 1,
        item_name: 'Broadsword',
        item_type: 'weapon',
        weight: 3,
        cost: 500,
        gurps_stats: '{"damage":"sw+1 cut"}',
      },
    ];

    window.alert = vi.fn();
    window.electronAPI = {
      dbGetAll: vi.fn((sql) => {
        if (sql.includes('FROM characters')) return characters;
        if (sql.includes('FROM items')) return items;
        if (sql.includes('FROM storages')) return storages;
        if (sql.includes('FROM item_locations')) return itemLocations;
        return [];
      }),
      dbGet: vi.fn(),
      dbRun: vi.fn(),
      dbPath: vi.fn(),
    };

    vi.resetModules();
    const { default: App } = await import('./App');

    render(
      <Provider store={store}>
        <App />
      </Provider>
    );

    expect(await screen.findByText('Portable Hole')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /On Person/i })).toBeInTheDocument();
    expect(await screen.findByText('Inventory')).toBeInTheDocument();
    expect(await screen.findByText('Encumbrance')).toBeInTheDocument();
  });
});
