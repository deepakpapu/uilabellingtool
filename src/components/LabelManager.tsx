import React, { useState } from 'react';
import type { Label } from '../types';
import './LabelManager.css';

interface Props {
  labels: Label[];
  onAdd: (name: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, name: string) => void;
}

export default function LabelManager({ labels, onAdd, onDelete, onUpdate }: Props) {
  const [input, setInput] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);

  function handleAdd() {
    if (input.trim()) {
      onAdd(input);
      setInput('');
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleAdd();
  }

  function commitEdit() {
    if (editing && editing.name.trim()) {
      onUpdate(editing.id, editing.name);
    }
    setEditing(null);
  }

  return (
    <div className="label-manager">
      <h3 className="panel-title">Labels</h3>
      <div className="label-add-row">
        <input
          className="label-input"
          type="text"
          placeholder="New label…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="btn btn-primary" onClick={handleAdd}>Add</button>
      </div>
      <ul className="label-list">
        {labels.length === 0 && (
          <li className="empty-hint">No labels yet. Add one above.</li>
        )}
        {labels.map(label => (
          <li key={label.id} className="label-item">
            <span className="label-color-dot" style={{ background: label.color }} />
            {editing?.id === label.id ? (
              <input
                className="label-edit-input"
                autoFocus
                value={editing.name}
                onChange={e => setEditing({ ...editing, name: e.target.value })}
                onBlur={commitEdit}
                onKeyDown={e => { if (e.key === 'Enter') commitEdit(); }}
              />
            ) : (
              <span className="label-name" onDoubleClick={() => setEditing({ id: label.id, name: label.name })}>
                {label.name}
              </span>
            )}
            <div className="label-actions">
              <button
                className="btn-icon"
                title="Rename (double-click name)"
                onClick={() => setEditing({ id: label.id, name: label.name })}
              >✏️</button>
              <button
                className="btn-icon btn-danger"
                title="Delete label"
                onClick={() => onDelete(label.id)}
              >🗑️</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
