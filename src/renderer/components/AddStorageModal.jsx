import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { refreshItemLocations, refreshStorages, setAddStorageOpen } from '../store';
import * as api from '../api';

const STORAGE_TYPES = [
  { value: 'on_person', label: 'On Person' },
  { value: 'backpack', label: 'Backpack' },
  { value: 'bag_of_holding', label: 'Bag of Holding' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'ship_cabin', label: 'Ship Cabin' },
  { value: 'chest', label: 'Chest' },
  { value: 'belt', label: 'Belt' },
  { value: 'belt_pouch', label: 'Belt Pouch' },
  { value: 'custom', label: 'Custom' },
];

const BINDING_TYPES = [
  { value: 'standard', label: 'Standard' },
  { value: 'spell', label: 'Spell' },
  { value: 'magic_item', label: 'Magic Item' },
];

const SPELL_OPTIONS = ['Lock', 'Ward', 'Mend', 'Sealed Portal'];
const MAGIC_ITEM_OPTIONS = ['Rune Key', 'Warding Sigil', 'Hearthstone', 'Bag of Holding'];

const STANDARD_ITEM_OPTIONS = [
  { value: 'Backpack', label: 'Backpack' },
  { value: 'Belt', label: 'Belt' },
  { value: 'Belt Pouch', label: 'Belt Pouch' },
];

const DEFAULT_SLOTS_BY_TYPE = {
  on_person: ['belt', 'pocket_l', 'pocket_r', 'back', 'hands', 'neck', 'boot_l', 'boot_r', 'sheath', 'pouch'],
  belt: ['belt'],
  belt_pouch: ['pouch'],
  backpack: ['main', 'side', 'strap'],
};

const DEFAULT_SUBLOCATIONS_BY_TYPE = {
  apartment: ['drawer', 'wardrobe', 'hidden'],
  ship_cabin: ['bunk', 'locker', 'cabin'],
  chest: ['lock', 'false_bottom'],
};

export function AddStorageModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state) => state.ui.addStorageOpen);
  const items = useSelector((state) => state.items.list);
  const defaultFatigue = useMemo(
    () => ({
      on_person: 0,
      backpack: 0,
      bag_of_holding: 1,
      apartment: 1,
      ship_cabin: 1,
      chest: 1,
      belt: 0,
      belt_pouch: 0,
      custom: 0,
    }),
    []
  );

  const [form, setForm] = useState({
    name: '',
    type: 'custom',
    slotLimit: 20,
    fatigueCost: 0,
    bindingType: 'standard',
    bindingName: '',
    standardItems: {
      Backpack: true,
      Belt: true,
      'Belt Pouch': true,
    },
    error: '',
  });

  if (!isOpen) return null;

  const handleClose = () => {
    setForm((prev) => ({
      ...prev,
      name: '',
      bindingName: '',
      bindingType: 'standard',
      standardItems: {
        Backpack: true,
        Belt: true,
        'Belt Pouch': true,
      },
      error: '',
    }));
    dispatch(setAddStorageOpen(false));
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => {
      if (field === 'type') {
        const fatigueCost = defaultFatigue[value] ?? 0;
        return { ...prev, [field]: value, fatigueCost };
      }
      if (field === 'bindingType') {
        return { ...prev, bindingType: value, bindingName: '' };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleStandardToggle = (label) => {
    setForm((prev) => ({
      ...prev,
      standardItems: {
        ...prev.standardItems,
        [label]: !prev.standardItems[label],
      },
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const metadataObj = {};
    const slotDefaults = DEFAULT_SLOTS_BY_TYPE[form.type];
    const subLocations = DEFAULT_SUBLOCATIONS_BY_TYPE[form.type];

    if (slotDefaults) {
      metadataObj.slots = slotDefaults;
    }
    if (subLocations) {
      metadataObj.sub_locations = subLocations;
    }
    metadataObj.binding = {
      type: form.bindingType,
      name: form.bindingType === 'standard' ? 'Standard' : form.bindingName || 'Unspecified',
    };
    metadataObj.default_items = Object.entries(form.standardItems)
      .filter(([, enabled]) => enabled)
      .map(([label]) => label);

    try {
      const result = await api.createStorage(
        form.name.trim() || 'New Storage',
        form.type,
        metadataObj,
        Number(form.slotLimit),
        Number(form.fatigueCost)
      );
      const storageId = result?.lastInsertRowid;
      if (storageId && items?.length) {
        const selectedItems = Object.entries(form.standardItems)
          .filter(([, enabled]) => enabled)
          .map(([label]) => label);
        for (const label of selectedItems) {
          const item = items.find((entry) => entry.name === label);
          if (item) {
            await api.addItemToStorage(item.id, storageId, null, 1);
          }
        }
      }
      await dispatch(refreshStorages());
      await dispatch(refreshItemLocations());
      handleClose();
    } catch (error) {
      setForm((prev) => ({ ...prev, error: 'Failed to create storage. Try again.' }));
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <form onSubmit={handleSubmit} className="modal-form">
          <header>
            <h2>Add Storage</h2>
          </header>
          <label>
            Name
            <input type="text" value={form.name} onChange={handleChange('name')} placeholder="e.g. Guild Vault" />
          </label>
          <label>
            Type
            <select value={form.type} onChange={handleChange('type')}>
              {STORAGE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Magic Binding
            <select value={form.bindingType} onChange={handleChange('bindingType')}>
              {BINDING_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>
          {form.bindingType !== 'standard' ? (
            <label>
              {form.bindingType === 'spell' ? 'Spell' : 'Magic Item'}
              <select value={form.bindingName} onChange={handleChange('bindingName')}>
                <option value="">Select one…</option>
                {(form.bindingType === 'spell' ? SPELL_OPTIONS : MAGIC_ITEM_OPTIONS).map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <div className="modal-grid">
            <label>
              Slot Limit
              <input type="number" min="0" value={form.slotLimit} onChange={handleChange('slotLimit')} />
            </label>
            <label>
              Fatigue Cost
              <input type="number" min="0" value={form.fatigueCost} onChange={handleChange('fatigueCost')} />
            </label>
          </div>
          <div className="checkbox-group">
            <span>Standard items</span>
            {STANDARD_ITEM_OPTIONS.map((entry) => (
              <label key={entry.value} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.standardItems[entry.label]}
                  onChange={() => handleStandardToggle(entry.label)}
                />
                {entry.label}
              </label>
            ))}
          </div>
          <p className="modal-help-text">
            Fatigue cost applies the first time you access a remote storage during a session. Magic binding describes any spells or items tied to this storage.
          </p>
          {form.error ? <p className="modal-error">{form.error}</p> : null}
          <footer className="modal-actions">
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Storage
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
