import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loadAll,
  setActiveStorage,
  setAddStorageOpen,
  setFatigueModal,
  refreshItemLocations,
} from './store';
import { PaperDoll } from './components/PaperDoll';
import { FatigueModal } from './components/FatigueModal';
import { AddStorageModal } from './components/AddStorageModal';
import { basicLift, encumbranceLabel, encumbranceLevel } from './utils/encumbrance';
import * as api from './api';
import './App.css';

const STORAGE_TYPE_LABELS = {
  on_person: 'On Person',
  backpack: 'Backpack',
  bag_of_holding: 'Bag of Holding',
  apartment: 'Apartment',
  ship_cabin: 'Ship Cabin',
  chest: 'Chest',
  custom: 'Custom',
};

const STORAGE_ICONS = {
  on_person: '🗡️',
  backpack: '🎒',
  bag_of_holding: '🌀',
  apartment: '🏠',
  ship_cabin: '🚢',
  chest: '📦',
  custom: '⭐',
};

const STAT_LABELS = {
  dr: 'DR',
  damage: 'Damage',
  st_req: 'ST Req',
  tl: 'TL',
  db: 'DB',
  notes: 'Notes',
};

function parseMetadata(metadata) {
  if (!metadata) return {};
  try {
    if (typeof metadata === 'string') {
      return JSON.parse(metadata);
    }
    return metadata;
  } catch {
    return {};
  }
}

function formatCost(cost) {
  return cost != null ? `$${cost}` : '—';
}

function formatWeight(weight) {
  return weight != null ? `${Number(weight).toFixed(2)} lb` : '—';
}

function slotLabel(slot) {
  if (!slot) return '—';
  return slot
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatStats(stats) {
  if (!stats) return '';
  let data = stats;
  if (typeof stats === 'string') {
    try {
      data = JSON.parse(stats);
    } catch {
      return stats;
    }
  }
  if (typeof data !== 'object' || data == null) {
    return String(data);
  }

  const entries = Object.entries(data).filter(([, value]) => value != null && value !== '');
  if (!entries.length) return '';
  return entries
    .map(([key, value]) => {
      const label = STAT_LABELS[key] ?? slotLabel(key);
      return `${label}: ${value}`;
    })
    .join(' · ');
}

export default function App() {
  const dispatch = useDispatch();
  const charactersState = useSelector((state) => state.characters);
  const storages = useSelector((state) => state.storages.list);
  const itemLocations = useSelector((state) => state.itemLocations.list);
  const ui = useSelector((state) => state.ui);
  const items = useSelector((state) => state.items.list);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [storageFilter, setStorageFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [slotSelections, setSlotSelections] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [focusedSlot, setFocusedSlot] = useState('');

  useEffect(() => {
    dispatch(loadAll());
  }, [dispatch]);

  const currentCharacter = useMemo(() => {
    if (!charactersState.list.length) return null;
    const chosen = charactersState.list.find((character) => character.id === charactersState.currentId);
    return chosen ?? charactersState.list[0];
  }, [charactersState]);

  useEffect(() => {
    if (!ui.activeStorageId && storages.length) {
      dispatch(setActiveStorage(storages[0].id));
    }
  }, [ui.activeStorageId, storages, dispatch]);

  const activeStorage = useMemo(
    () => storages.find((storage) => storage.id === ui.activeStorageId) ?? storages[0],
    [storages, ui.activeStorageId]
  );

  useEffect(() => {
    setSelectedItems([]);
    setSlotSelections({});
    setErrorMessage('');
  }, [activeStorage]);

  const storageMap = useMemo(() => {
    const map = new Map();
    storages.forEach((storage) => {
      map.set(storage.id, storage);
    });
    return map;
  }, [storages]);

  const typeOptions = useMemo(() => {
    const types = new Set(itemLocations.map((location) => location.item_type).filter(Boolean));
    return Array.from(types).sort();
  }, [itemLocations]);

  const filteredRows = useMemo(() => {
    return itemLocations
      .map((location) => {
        const storage = storageMap.get(location.storage_id);
        return {
          ...location,
          storageName: storage?.name ?? 'Unassigned',
          storageType: storage?.type ?? 'custom',
          storageFatigue: storage?.fatigue_cost ?? 0,
        };
      })
      .filter((row) => {
        if (typeFilter !== 'all' && row.item_type !== typeFilter) return false;
        if (storageFilter !== 'all' && row.storageType !== storageFilter) return false;
        if (searchTerm && !row.item_name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => a.item_name.localeCompare(b.item_name));
  }, [itemLocations, storageMap, searchTerm, typeFilter, storageFilter]);

  const activeMetadata = useMemo(() => parseMetadata(activeStorage?.metadata), [activeStorage]);
  const slotList = activeMetadata?.slots ?? [];

  const equippedBySlot = useMemo(() => {
    if (!activeStorage) return {};
    const equipped = {};
    itemLocations.forEach((location) => {
      if (location.storage_id === activeStorage.id && location.slot) {
        equipped[location.slot] = location.item_name;
      }
    });
    return equipped;
  }, [itemLocations, activeStorage]);

  const focusedSlotDetail = useMemo(() => {
    if (!focusedSlot) return null;
    const slotLocation = itemLocations.find(
      (location) => location.storage_id === activeStorage?.id && location.slot === focusedSlot
    );
    if (!slotLocation) return { slot: focusedSlot, empty: true };
    const item = items.find((entry) => entry.id === slotLocation.item_id);
    return { slot: focusedSlot, empty: false, location: slotLocation, item };
  }, [focusedSlot, itemLocations, activeStorage, items]);

  const onPersonStorage = useMemo(() => storages.find((storage) => storage.type === 'on_person'), [storages]);
  const onPersonWeight = useMemo(() => {
    if (!onPersonStorage) return 0;
    return itemLocations
      .filter((location) => location.storage_id === onPersonStorage.id)
      .reduce((total, location) => total + Number(location.weight ?? 0) * (location.quantity ?? 1), 0);
  }, [itemLocations, onPersonStorage]);

  const totalCarriedWeight = useMemo(() => {
    const carriedTypes = new Set(['on_person', 'backpack', 'bag_of_holding']);
    return itemLocations
      .filter((location) => {
        const storage = storageMap.get(location.storage_id);
        return storage ? carriedTypes.has(storage.type) : false;
      })
      .reduce((total, location) => total + Number(location.weight ?? 0) * (location.quantity ?? 1), 0);
  }, [itemLocations, storageMap]);

  const encLevel = encumbranceLevel(onPersonWeight, currentCharacter?.st ?? 10);
  const encLabel = encumbranceLabel(encLevel);
  const basicLiftValue = basicLift(currentCharacter?.st ?? 10);

  const occupiedSlots = useMemo(() => {
    if (!activeStorage || !slotList.length) return new Set();
    const set = new Set();
    itemLocations.forEach((location) => {
      if (location.storage_id === activeStorage.id && location.slot) {
        set.add(location.slot);
      }
    });
    return set;
  }, [itemLocations, activeStorage, slotList]);

  const handleToggleItem = (id) => {
    setSelectedItems((prev) => {
      if (prev.includes(id)) {
        const updated = prev.filter((itemId) => itemId !== id);
        setSlotSelections((slots) => {
          const { [id]: _, ...rest } = slots;
          return rest;
        });
        return updated;
      }
      return [...prev, id];
    });
  };

  const handleSlotChange = (id, value) => {
    setSlotSelections((prev) => ({ ...prev, [id]: value || null }));
  };

  const getAvailableSlotsForItem = useCallback(
    (itemId, currentSlot) => {
      if (!slotList.length) return [];
      return slotList.filter((slot) => {
        if (slot === currentSlot) return true;
        if (occupiedSlots.has(slot)) return false;
        return !Object.entries(slotSelections).some(([otherId, selectedSlot]) => {
          if (Number(otherId) === Number(itemId)) return false;
          return selectedSlot === slot;
        });
      });
    },
    [slotList, occupiedSlots, slotSelections]
  );

  const selectedSummaries = useMemo(() => {
    const rows = filteredRows.filter((row) => selectedItems.includes(row.id));
    const totalWeight = rows.reduce((total, row) => total + Number(row.weight ?? 0) * (row.quantity ?? 1), 0);
    return { rows, totalWeight };
  }, [filteredRows, selectedItems]);

  const applyMoves = async () => {
    if (!activeStorage) return;
    const { rows } = selectedSummaries;
    if (!rows.length) return;

    if (activeStorage.type === 'on_person') {
      for (const row of rows) {
        if (!slotSelections[row.id]) {
          setErrorMessage('Select a target slot for each item before applying the switch.');
          return;
        }
      }
    }

    setIsApplying(true);
    setErrorMessage('');

    const moveItems = async () => {
      try {
        for (const row of rows) {
          const targetSlot = activeStorage.type === 'on_person' ? slotSelections[row.id] ?? row.slot : null;
          await api.moveItem(row.id, activeStorage.id, targetSlot);
        }
        await dispatch(refreshItemLocations());
        setSelectedItems([]);
        setSlotSelections({});
      } catch (error) {
        console.error('Failed to move item:', error);
        setErrorMessage('Unable to apply switch. Check slot availability and try again.');
      } finally {
        setIsApplying(false);
      }
    };

    if ((activeStorage.fatigue_cost ?? 0) > 0) {
      dispatch(
        setFatigueModal({
          cost: activeStorage.fatigue_cost,
          onConfirm: () => {
            dispatch(setFatigueModal(null));
            moveItems();
          },
          onCancel: () => {
            dispatch(setFatigueModal(null));
            setIsApplying(false);
          },
        })
      );
    } else {
      await moveItems();
    }
  };

  const renderTargetSlotCell = (row) => {
    if (!slotList.length || !selectedItems.includes(row.id) || activeStorage?.type !== 'on_person') {
      return <td className="muted">—</td>;
    }
    const options = getAvailableSlotsForItem(row.id, row.slot);
    return (
      <td>
        <select value={slotSelections[row.id] ?? row.slot ?? ''} onChange={(event) => handleSlotChange(row.id, event.target.value)}>
          <option value="">Pick slot…</option>
          {options.map((slot) => (
            <option key={slot} value={slot}>
              {slotLabel(slot)}
            </option>
          ))}
        </select>
      </td>
    );
  };

  return (
    <div className="app-root">
      <AddStorageModal />
      <FatigueModal cost={ui.fatigueModal?.cost ?? null} onConfirm={ui.fatigueModal?.onConfirm} onCancel={ui.fatigueModal?.onCancel} />

      <header className="app-header">
        <div>
          <h1>Portable Hole</h1>
          <p>GURPS-inspired vault and gear orchestrator</p>
        </div>
        <div className="character-badges">
          <div className="badge">
            <span>ST</span>
            <strong>{currentCharacter?.st ?? '—'}</strong>
          </div>
          <div className="badge">
            <span>DX</span>
            <strong>{currentCharacter?.dx ?? '—'}</strong>
          </div>
          <div className="badge">
            <span>IQ</span>
            <strong>{currentCharacter?.iq ?? '—'}</strong>
          </div>
          <div className="badge">
            <span>HT</span>
            <strong>{currentCharacter?.ht ?? '—'}</strong>
          </div>
          <button type="button" className="btn-secondary" onClick={() => window.alert('Character management coming soon!')}>
            Manage Characters
          </button>
        </div>
      </header>

      <div className="app-body">
        <nav className="storage-nav">
          {storages.map((storage) => {
            const isActive = storage.id === activeStorage?.id;
            return (
              <button
                key={storage.id}
                className={`storage-tab ${isActive ? 'active' : ''}`}
                type="button"
                onClick={() => dispatch(setActiveStorage(storage.id))}
              >
                <span className="icon">{STORAGE_ICONS[storage.type] ?? '📦'}</span>
                <div>
                  <strong>{storage.name}</strong>
                  <span>{STORAGE_TYPE_LABELS[storage.type] ?? 'Storage'}</span>
                </div>
                {storage.fatigue_cost ? <span className="fatigue-chip">{storage.fatigue_cost} FP</span> : null}
              </button>
            );
          })}
          <button type="button" className="storage-add" onClick={() => dispatch(setAddStorageOpen(true))}>
            + Add Storage
          </button>
        </nav>

        <main className="center-pane">
          <section className="paper-doll-card">
            <header>
              <h2>{activeStorage?.name ?? 'Storage'}</h2>
              <p>{STORAGE_TYPE_LABELS[activeStorage?.type] ?? 'Custom stash'}</p>
            </header>
            <div className="paper-doll-layout">
              <div className="paper-doll-frame">
                <PaperDoll
                  equippedBySlot={equippedBySlot}
                  selectedSlot={focusedSlot}
                  onSlotClick={(slotId) => setFocusedSlot(slotId)}
                />
              </div>
              <div className="slot-panel">
                <div className="slot-focus">
                  <h3>{focusedSlot ? slotLabel(focusedSlot) : 'Select a slot'}</h3>
                  {focusedSlotDetail ? (
                    focusedSlotDetail.empty ? (
                      <p className="muted">Empty slot. Click an item to move it here.</p>
                    ) : (
                      <div>
                        <strong>{focusedSlotDetail.item?.name ?? focusedSlotDetail.location.item_name}</strong>
                        <p className="muted small">{formatStats(focusedSlotDetail.location.gurps_stats)}</p>
                        <div className="slot-meta">
                          <span>Weight: {formatWeight(focusedSlotDetail.location.weight)}</span>
                          <span>Cost: {formatCost(focusedSlotDetail.location.cost)}</span>
                        </div>
                      </div>
                    )
                  ) : (
                    <p className="muted">Choose a slot on the paper doll.</p>
                  )}
                </div>
                <ul className="slot-list">
                {slotList.length ? (
                  slotList.map((slot) => (
                    <li key={slot}>
                      <span>{slotLabel(slot)}</span>
                      <strong>{equippedBySlot[slot] ?? 'Empty'}</strong>
                    </li>
                  ))
                ) : (
                  <li className="muted">No slot map for this storage.</li>
                )}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <section className="inventory-panel">
          <header className="inventory-header">
            <div>
              <h2>Inventory</h2>
              <p>{filteredRows.length} items tracked</p>
            </div>
            <div className="inventory-filters">
              <input
                type="search"
                placeholder="Search items…"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <select value={storageFilter} onChange={(event) => setStorageFilter(event.target.value)}>
                <option value="all">All storages</option>
                {Array.from(new Set(storages.map((storage) => storage.type))).map((type) => (
                  <option key={type} value={type}>
                    {STORAGE_TYPE_LABELS[type] ?? slotLabel(type)}
                  </option>
                ))}
              </select>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="all">All types</option>
                {typeOptions.map((type) => (
                  <option key={type} value={type}>
                    {slotLabel(type)}
                  </option>
                ))}
              </select>
            </div>
          </header>

          {errorMessage ? <div className="error-banner">{errorMessage}</div> : null}

          <div className="inventory-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th />
                  <th>Item</th>
                  <th>Type</th>
                  <th>Weight</th>
                  <th>Cost</th>
                  <th>DR</th>
                  <th>DB</th>
                  <th>Damage</th>
                  <th>TL</th>
                  <th>Current Location</th>
                  <th>Slot</th>
                  {activeStorage?.type === 'on_person' && <th>Target Slot</th>}
                </tr>
              </thead>
              <tbody>
                {filteredRows.length ? (
                  filteredRows.map((row) => {
                  const isSelected = selectedItems.includes(row.id);
                  const stats = (() => {
                    if (!row.gurps_stats) return {};
                    try {
                      return JSON.parse(row.gurps_stats);
                    } catch {
                      return {};
                    }
                  })();
                  return (
                    <tr key={row.id} className={isSelected ? 'selected' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleItem(row.id)}
                          aria-label={`Select ${row.item_name}`}
                        />
                      </td>
                      <td>
                        <strong>{row.item_name}</strong>
                        {formatStats(row.gurps_stats) ? (
                          <span className="muted small">{formatStats(row.gurps_stats)}</span>
                        ) : null}
                      </td>
                      <td>{slotLabel(row.item_type)}</td>
                      <td>{formatWeight(row.weight)}</td>
                      <td>{formatCost(row.cost)}</td>
                      <td>{stats.dr ?? '—'}</td>
                      <td>{stats.db ?? '—'}</td>
                      <td>{stats.damage ?? '—'}</td>
                      <td>{stats.tl ?? '—'}</td>
                      <td>
                        <span>{row.storageName}</span>
                        <span className="muted small">{STORAGE_TYPE_LABELS[row.storageType] ?? 'Storage'}</span>
                      </td>
                      <td>{slotLabel(row.slot)}</td>
                      {activeStorage?.type === 'on_person' ? renderTargetSlotCell(row) : null}
                    </tr>
                  );
                })
                ) : (
                  <tr>
                    <td colSpan={activeStorage?.type === 'on_person' ? 12 : 11} className="muted">
                      No items match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <footer className="encumbrance-bar">
        <div className="encumbrance-grid">
          <div className="encumbrance-cell">
            <span>ST</span>
            <strong>{currentCharacter?.st ?? '—'}</strong>
          </div>
          <div className="encumbrance-cell">
            <span>Basic Lift</span>
            <strong>{basicLiftValue.toFixed(1)} lb</strong>
          </div>
          <div className="encumbrance-cell">
            <span>On Person</span>
            <strong>{formatWeight(onPersonWeight)}</strong>
          </div>
          <div className="encumbrance-cell">
            <span>Encumbrance</span>
            <strong>{encLabel}</strong>
          </div>
          <div className="encumbrance-cell">
            <span>Carried Total</span>
            <strong>{formatWeight(totalCarriedWeight)}</strong>
          </div>
          {selectedItems.length ? (
            <div className="encumbrance-cell">
              <span>Queued Weight</span>
              <strong>{formatWeight(selectedSummaries.totalWeight)}</strong>
            </div>
          ) : null}
        </div>
        <div className="spacer" />
        {selectedItems.length ? (
          <button
            type="button"
            className="btn-primary"
            onClick={applyMoves}
            disabled={isApplying}
            aria-live="polite"
          >
            Apply Switch ({selectedItems.length})
          </button>
        ) : (
          <span className="muted">Select items to queue a switch.</span>
        )}
      </footer>
    </div>
  );
}
