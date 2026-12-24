'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Check, X } from 'lucide-react';
import {
  getAdminCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  SIZE_SYSTEMS,
  SIZE_SYSTEM_LABELS,
  type AdminCategoryNode,
  type SizeSystem,
} from '@/lib/admin-categories';

const MAX_DEPTH = 3;
const inputClass = 'border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-ink';
const iconBtn = 'flex h-8 w-8 items-center justify-center text-muted hover:text-ink disabled:opacity-30';

type Handlers = { onChanged: () => void; onError: (msg: string) => void };

// ---------- Add form (department or sub-category) ----------

function AddCategoryForm({
  parent,
  defaultSize,
  onDone,
  onCancel,
  onError,
}: {
  parent: string | null;
  defaultSize: SizeSystem;
  onDone: () => void;
  onCancel?: () => void;
  onError: (msg: string) => void;
}) {
  const [name, setName] = useState('');
  const [sizeSystem, setSizeSystem] = useState<SizeSystem>(defaultSize);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return onError('Category names need at least 2 characters.');
    setBusy(true);
    try {
      await createCategory({ name: name.trim(), parent, sizeSystem });
      setName('');
      onDone();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <input
        autoFocus={!!parent}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={parent ? 'Sub-category name, e.g. Puffer jackets' : 'Department name, e.g. Kids'}
        maxLength={60}
        className={`${inputClass} w-64`}
      />
      <select value={sizeSystem} onChange={(e) => setSizeSystem(e.target.value as SizeSystem)} className={inputClass}>
        {SIZE_SYSTEMS.map((s) => (
          <option key={s} value={s}>
            {SIZE_SYSTEM_LABELS[s]}
          </option>
        ))}
      </select>
      <button type="submit" disabled={busy} className="bg-accent px-4 py-2 text-sm text-white disabled:opacity-50">
        {busy ? 'Adding…' : parent ? 'Add' : 'Add department'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="px-2 py-2 text-sm text-muted hover:text-ink">
          Cancel
        </button>
      )}
    </form>
  );
}

// ---------- One row in the tree (and its children) ----------

function CategoryRow({ node, depth, onChanged, onError }: { node: AdminCategoryNode; depth: number } & Handlers) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(node.name);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === node.name) {
      setName(node.name);
      return setEditing(false);
    }
    if (depth === 1 && !window.confirm('Renaming a department changes its web address, and its header menu link will stop working until navigation.ts is updated. Continue?')) {
      return;
    }
    run(async () => {
      await updateCategory(node._id, { name: trimmed });
      setEditing(false);
    });
  };

  const changeSize = (sizeSystem: SizeSystem) => {
    if (
      node.productCount > 0 &&
      !window.confirm(
        `${node.productCount} product(s) here already have sizes. Changing the size system changes how sizes are shown and converted on their pages. Continue?`
      )
    ) {
      return;
    }
    run(() => updateCategory(node._id, { sizeSystem }));
  };

  const remove = () => {
    if (!window.confirm(`Delete "${node.name}"? This can't be undone.`)) return;
    run(() => deleteCategory(node._id));
  };

  const canDelete = node.children.length === 0 && node.productCount === 0;

  return (
    <>
      <li
        className={`flex flex-wrap items-center gap-3 border-b border-line py-3 pr-4 ${node.isActive ? '' : 'text-muted'}`}
        style={{ paddingLeft: 16 + (depth - 1) * 28 }}
      >
        {/* Name */}
        <div className="min-w-48 flex-1">
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveName();
                  if (e.key === 'Escape') {
                    setName(node.name);
                    setEditing(false);
                  }
                }}
                className={`${inputClass} w-52`}
              />
              <button type="button" onClick={saveName} disabled={busy} aria-label="Save name" className={iconBtn}>
                <Check size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setName(node.name);
                  setEditing(false);
                }}
                aria-label="Cancel"
                className={iconBtn}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <p className={depth === 1 ? 'font-medium' : ''}>
              {depth > 1 && <span className="mr-2 text-line">└</span>}
              {node.name}
              {!node.isActive && <span className="ml-2 text-xs">(hidden)</span>}
            </p>
          )}
          <p className="text-xs text-muted">/{node.slug}</p>
        </div>

        {/* Size system */}
        <select
          value={node.sizeSystem}
          disabled={busy}
          onChange={(e) => changeSize(e.target.value as SizeSystem)}
          aria-label={`Size system for ${node.name}`}
          className="border border-line bg-paper px-2 py-1.5 text-xs outline-none focus:border-ink"
        >
          {SIZE_SYSTEMS.map((s) => (
            <option key={s} value={s}>
              {SIZE_SYSTEM_LABELS[s]}
            </option>
          ))}
        </select>

        {/* Products */}
        <span className="w-24 text-xs text-muted">
          {node.productCount} {node.productCount === 1 ? 'product' : 'products'}
        </span>

        {/* Actions */}
        <div className="flex gap-1">
          {depth < MAX_DEPTH && (
            <button type="button" onClick={() => setAdding(true)} disabled={busy} aria-label="Add sub-category" title="Add sub-category" className={iconBtn}>
              <Plus size={16} strokeWidth={1.5} />
            </button>
          )}
          <button type="button" onClick={() => setEditing(true)} disabled={busy || editing} aria-label="Rename" title="Rename" className={iconBtn}>
            <Pencil size={15} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => run(() => updateCategory(node._id, { isActive: !node.isActive }))}
            disabled={busy}
            aria-label={node.isActive ? 'Hide' : 'Show'}
            title={node.isActive ? 'Hide from the shop' : 'Show in the shop'}
            className={iconBtn}
          >
            {node.isActive ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy || !canDelete}
            aria-label="Delete"
            title={canDelete ? 'Delete' : 'Has sub-categories or products. Hide it instead.'}
            className={`${iconBtn} hover:text-sale`}
          >
            <Trash2 size={15} strokeWidth={1.5} />
          </button>
        </div>
      </li>

      {/* Add sub-category form */}
      {adding && (
        <li className="border-b border-line bg-paper py-3 pr-4" style={{ paddingLeft: 16 + depth * 28 }}>
          <AddCategoryForm
            parent={node._id}
            defaultSize={node.sizeSystem}
            onDone={() => {
              setAdding(false);
              onChanged();
            }}
            onCancel={() => setAdding(false)}
            onError={onError}
          />
        </li>
      )}

      {/* Children */}
      {node.children.map((child) => (
        <CategoryRow key={child._id} node={child} depth={depth + 1} onChanged={onChanged} onError={onError} />
      ))}
    </>
  );
}

// ---------- Page ----------

export default function AdminCategoriesPage() {
  const [tree, setTree] = useState<AdminCategoryNode[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    getAdminCategoryTree()
      .then(setTree)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-4xl">Categories</h1>
      <p className="mt-1 text-sm text-muted">
        Up to 3 levels: Department → Category → Sub-category. New sub-categories start with their parent's size
        system.
      </p>

      <div className="mt-6">
        <AddCategoryForm parent={null} defaultSize="letter" onDone={load} onError={setError} />
      </div>

      {error && (
        <p role="alert" className="mt-4 flex items-start justify-between gap-4 border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
          {error}
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </p>
      )}

      {tree === null && !error && <div className="mt-6 h-64 animate-pulse bg-line" />}

      {tree && (
        <ul className="mt-6 border border-b-0 border-line bg-surface text-sm">
          {tree.length === 0 && (
            <li className="border-b border-line px-4 py-10 text-center text-muted">No categories yet.</li>
          )}
          {tree.map((node) => (
            <CategoryRow
              key={node._id}
              node={node}
              depth={1}
              onChanged={() => {
                setError(null);
                load();
              }}
              onError={setError}
            />
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-muted">
        Hidden categories don't appear in the shop's category pages, but their products still show in New in and
        search. Product counts are for products directly in each category.
      </p>
    </div>
  );
}