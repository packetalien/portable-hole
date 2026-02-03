import React from 'react';

export function FatigueModal({ cost, onConfirm, onCancel }) {
  if (cost == null) return null;
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <div className="fatigue-modal-body">
          <h2>Expend Fatigue?</h2>
          <p>
            Accessing this storage will cost <strong>{cost} FP</strong>. Confirm to proceed and apply queued item transfers.
          </p>
        </div>
        <footer className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={onConfirm}>
            Spend {cost} FP
          </button>
        </footer>
      </div>
    </div>
  );
}
