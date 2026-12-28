import { useCallback, useEffect, useMemo, useState } from 'react';
import type { InventoryTransactionDomain, MaterialCatalogItemDomain, MaterialDomain } from '@constructtrack/types';
import { unwrapList, unwrapItem, formatDate } from '../../utils';
import { authFetch } from '../../auth-fetch';
import { FilterDropdown } from '../../shared/components/FilterDropdown';
import { Skeleton } from '../../shared/components/Skeleton';
import { ChevronLeft, ChevronRight, Loader2 } from '../../shared/components/icons';

const TRANSACTION_TYPES = ['receive', 'consume', 'adjust', 'transfer'] as const;
const ADD_NEW_MATERIAL = '__add_new__';

const TYPE_STYLES: Record<string, string> = {
  receive: 'bg-success/10 text-success',
  consume: 'bg-danger/10 text-danger',
  adjust: 'bg-primary/10 text-primary',
  transfer: 'bg-info/10 text-info',
};

export function TransactionLedger() {
  const [transactions, setTransactions] = useState<InventoryTransactionDomain[]>([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 0, totalItems: 0 });
  const [materials, setMaterials] = useState<MaterialDomain[]>([]);
  const [catalogItems, setCatalogItems] = useState<MaterialCatalogItemDomain[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formType, setFormType] = useState<string>('receive');
  const [formQuantity, setFormQuantity] = useState('');
  const [formMaterialId, setFormMaterialId] = useState('');
  const [catalogSelection, setCatalogSelection] = useState<string>('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newMaterialName, setNewMaterialName] = useState('');
  const [newMaterialUnit, setNewMaterialUnit] = useState('');
  const [newMaterialReorder, setNewMaterialReorder] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formCostCents, setFormCostCents] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadTransactions = useCallback(async (page: number, signal?: AbortSignal) => {
    const res = await authFetch(`/api/v1/inventory/transactions?page=${page}`, { signal });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.message ?? 'Failed to fetch transactions');
    const rows = unwrapList<InventoryTransactionDomain>(json);
    setTransactions(rows);
    setMeta(json.meta ?? { page, totalPages: 1, totalItems: rows.length });
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const controller = new AbortController();
    try {
      const [, matRes, catRes] = await Promise.all([
        loadTransactions(1, controller.signal),
        authFetch('/api/v1/materials', { signal: controller.signal }),
        authFetch('/api/v1/materials/catalog', { signal: controller.signal }),
      ]);
      const [matJson, catJson] = await Promise.all([
        matRes.json().catch(() => null),
        catRes.json().catch(() => null),
      ]);
      const serverMessage = (body: unknown): string | null =>
        (body && typeof body === 'object' && 'message' in body
          ? String((body as { message: unknown }).message)
          : null);
      if (!matRes.ok) throw new Error(serverMessage(matJson) ?? 'Failed to fetch materials');
      if (!catRes.ok) throw new Error(serverMessage(catJson) ?? 'Failed to fetch material catalog');
      setMaterials(unwrapList<MaterialDomain>(matJson ?? { data: [] }));
      setCatalogItems(unwrapList<MaterialCatalogItemDomain>(catJson ?? { data: [] }));
    } catch (err: unknown) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadTransactions]);

  /**
   * Resolves a selected catalog item to an existing Material by name, or
   * creates a new Material for it and returns that id.
   */
  const ensureMaterial = useCallback(
    async (item: { name: string; unit?: string; sku?: string; reorderPoint?: number }): Promise<string> => {
      const existing = materials.find((m) => m.name.toLowerCase() === item.name.toLowerCase());
      if (existing) return existing.id;
      const res = await authFetch('/api/v1/materials', {
        method: 'POST',
        body: JSON.stringify({
          name: item.name,
          unit: item.unit ?? 'each',
          sku: item.sku ?? `MAT-${Date.now().toString(36).toUpperCase()}`,
          reorderPoint: item.reorderPoint ?? 0,
        }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message ?? 'Failed to create material');
      }
      const created = unwrapItem<MaterialDomain>(await res.json());
      setMaterials((prev) => [...prev, created]);
      return created.id;
    },
    [materials],
  );

  async function handleCatalogSelect(value: string) {
    setCatalogSelection(value);
    if (value === ADD_NEW_MATERIAL) {
      setIsAddingNew(true);
      return;
    }
    if (!value) {
      setIsAddingNew(false);
      return;
    }
    setIsAddingNew(false);
    setError(null);
    try {
      const item = catalogItems.find((c) => c.id === value);
      if (!item) return;
      const materialId = await ensureMaterial({ name: item.name, unit: item.unit, sku: item.sku });
      setFormMaterialId(materialId);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleCreateNewMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!newMaterialName.trim()) return;
    setError(null);
    const reorderNum = newMaterialReorder.trim() === '' ? 0 : parseFloat(newMaterialReorder);
    if (newMaterialReorder.trim() !== '' && (!Number.isFinite(reorderNum) || reorderNum < 0)) {
      setError('Reorder threshold must be zero or a positive number');
      return;
    }
    try {
      const materialId = await ensureMaterial({
        name: newMaterialName.trim(),
        unit: newMaterialUnit.trim() || undefined,
        reorderPoint: reorderNum,
      });
      setFormMaterialId(materialId);
      setNewMaterialName('');
      setNewMaterialUnit('');
      setNewMaterialReorder('');
      setIsAddingNew(false);
      setCatalogSelection('');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  async function changePage(page: number) {
    setError(null);
    setIsLoading(true);
    try {
      await loadTransactions(page);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRecordTransaction(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const quantity = parseInt(formQuantity, 10);
      if (isNaN(quantity) || quantity <= 0) throw new Error('Quantity must be a positive number');
      const body: Record<string, unknown> = { type: formType, quantity, materialId: formMaterialId };
      if (formProjectId) body.projectId = formProjectId;
      if (formNote) body.note = formNote;
      // Form collects major currency units; backend stores cents.
      const costMajorNum = parseFloat(formCostCents);
      if (Number.isFinite(costMajorNum) && costMajorNum > 0) {
        body.costCents = Math.round(costMajorNum * 100);
      }

      const res = await authFetch('/api/v1/inventory/transactions', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(errBody?.message ?? 'Failed to record transaction');
      }
      setFormQuantity('');
      setFormProjectId('');
      setFormNote('');
      setFormCostCents('');
      await changePage(1);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const materialMap = useMemo(() => new Map(materials.map((m) => [m.id, m])), [materials]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transaction Ledger</h1>
          <p className="mt-1 text-sm text-foreground-muted">{meta.totalItems.toLocaleString()} transactions</p>
        </div>
        {meta.totalPages > 1 && (
          <nav aria-label="Transaction pages" className="flex items-center gap-3 text-sm">
            <button
              aria-label="Previous page"
              disabled={isLoading || isSubmitting || meta.page <= 1}
              onClick={() => void changePage(meta.page - 1)}
              className="rounded-lg bg-surface p-2 shadow-sm disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span aria-live="polite">Page {meta.page} of {meta.totalPages}</span>
            <button
              aria-label="Next page"
              disabled={isLoading || isSubmitting || meta.page >= meta.totalPages}
              onClick={() => void changePage(meta.page + 1)}
              className="rounded-lg bg-surface p-2 shadow-sm disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          {error && (
            <div className="mb-4 rounded-lg border border-danger/20 bg-danger/5 p-3 text-sm text-danger">
              {error}
              <button onClick={() => fetchData()} className="ml-2 font-medium underline">Retry</button>
            </div>
          )}

          <div className="divide-y divide-border rounded-lg border border-border">
            {isLoading ? (
              <div className="space-y-4 p-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex animate-pulse items-center justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </div>
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : !error && transactions.length === 0 ? (
              <div className="p-4 text-center text-sm text-foreground-muted">No transactions found</div>
            ) : (
              transactions.map((tx) => {
                const mat = materialMap.get(tx.materialId);
                const isIncrease = tx.type === 'receive';
                return (
                  <div key={tx.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">{mat?.name ?? tx.materialId}</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_STYLES[tx.type] ?? 'bg-foreground-muted/10 text-foreground-muted'}`}>
                          {tx.type}
                        </span>
                      </div>
                      <div className="text-foreground-muted">{tx.note ?? 'No note'}</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${isIncrease ? 'text-success' : 'text-danger'}`}>
                        {isIncrease ? '+' : '-'}{tx.quantity}
                      </div>
                      <div className="text-xs text-foreground-muted">{formatDate(tx.createdAt)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Record Transaction</h3>
          <form onSubmit={(e) => { void handleRecordTransaction(e); }} className="space-y-3">
            <div>
              <label htmlFor="tx-type" className="mb-1.5 block text-sm font-medium text-foreground">Type</label>
              <FilterDropdown
                value={formType}
                onChange={setFormType}
                className="w-full"
                options={TRANSACTION_TYPES.map((t) => ({ value: t, label: t }))}
              />
            </div>
            <div>
              <label htmlFor="tx-catalog" className="mb-1.5 block text-sm font-medium text-foreground">Material catalog</label>
              <FilterDropdown
                value={catalogSelection}
                onChange={(v) => { void handleCatalogSelect(v); }}
                placeholder="Pick from catalog"
                className="w-full"
                options={[
                  { value: '', label: 'Pick from catalog' },
                  ...catalogItems.map((c) => ({ value: c.id, label: `${c.name} (${c.category})` })),
                  { value: ADD_NEW_MATERIAL, label: '+ Add new material' },
                ]}
              />
            </div>
            {isAddingNew && (
              <div className="space-y-3 rounded-lg border border-border bg-surface-muted p-3">
                <div>
                  <label htmlFor="tx-new-name" className="mb-1.5 block text-sm font-medium text-foreground">New material name</label>
                  <input id="tx-new-name" type="text" value={newMaterialName} onChange={(e) => setNewMaterialName(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="e.g. Cement Portland 42.5R" required />
                </div>
                <div>
                  <label htmlFor="tx-new-unit" className="mb-1.5 block text-sm font-medium text-foreground">Unit (optional)</label>
                  <input id="tx-new-unit" type="text" value={newMaterialUnit} onChange={(e) => setNewMaterialUnit(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="e.g. bag" />
                </div>
                <div>
                  <label htmlFor="tx-new-reorder" className="mb-1.5 block text-sm font-medium text-foreground">Reorder threshold</label>
                  <input id="tx-new-reorder" type="number" min={0} step="1" value={newMaterialReorder} onChange={(e) => setNewMaterialReorder(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="e.g. 10" />
                </div>
                <button
                  type="button"
                  onClick={(e) => { void handleCreateNewMaterial(e); }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-2 text-sm font-medium text-action-foreground transition-colors hover:bg-action/90"
                >
                  Create &amp; select
                </button>
              </div>
            )}
            <div>
              <label htmlFor="tx-material" className="mb-1.5 block text-sm font-medium text-foreground">Material {catalogSelection ? '(resolved)' : ''}</label>
              <FilterDropdown
                value={formMaterialId}
                onChange={setFormMaterialId}
                placeholder="Select material"
                className="w-full"
                options={[
                  { value: '', label: 'Select material' },
                  ...materials.map((m) => ({ value: m.id, label: `${m.name} (${m.sku})` })),
                ]}
              />
            </div>
            <div>
              <label htmlFor="tx-quantity" className="mb-1.5 block text-sm font-medium text-foreground">Quantity</label>
              <input id="tx-quantity" type="number" min={1} value={formQuantity} onChange={(e) => setFormQuantity(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" required />
            </div>
            <div>
              <label htmlFor="tx-project" className="mb-1.5 block text-sm font-medium text-foreground">Project ID (optional)</label>
              <input id="tx-project" type="text" value={formProjectId} onChange={(e) => setFormProjectId(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label htmlFor="tx-cost" className="mb-1.5 block text-sm font-medium text-foreground">Cost (optional)</label>
              <input id="tx-cost" type="number" min={0} step="0.01" value={formCostCents} onChange={(e) => setFormCostCents(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" placeholder="0.00" />
            </div>
            <div>
              <label htmlFor="tx-note" className="mb-1.5 block text-sm font-medium text-foreground">Note (optional)</label>
              <input id="tx-note" type="text" value={formNote} onChange={(e) => setFormNote(e.target.value)} className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-2.5 text-sm font-medium text-action-foreground transition-colors hover:bg-action/90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Recording...' : 'Record Transaction'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
