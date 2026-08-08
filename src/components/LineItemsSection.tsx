import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Copy as DuplicateIcon,
  PackagePlus,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Product, ProductUnit, TaxType, CalculationResult } from '../types';
import { formatCurrency, calculateDocumentTotals } from '../utils/calculations';
import { InlineProductModal } from './InlineProductModal';

export interface LineItemState {
  id?: string;
  productId?: string;
  name: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  unit: ProductUnit;
  unitPrice: number;
  discountPercent: number;
  gstPercent: number;
  showDescription?: boolean;
}

interface LineItemsSectionProps {
  items: LineItemState[];
  setItems: React.Dispatch<React.SetStateAction<LineItemState[]>>;
  products: Product[];
  taxType: TaxType;
  shipping?: number;
  calcResult: CalculationResult;
  onProductCreated?: (product: Product) => void;
}

export const LineItemsSection: React.FC<LineItemsSectionProps> = ({
  items,
  setItems,
  products,
  taxType,
  shipping = 0,
  calcResult,
  onProductCreated,
}) => {
  const [isAddProdModalOpen, setIsAddProdModalOpen] = useState(false);
  const [targetItemIndexForModal, setTargetItemIndexForModal] = useState<number | null>(null);

  // Search dropdown active state per item index
  const [activeDropdownIndex, setActiveDropdownIndex] = useState<number | null>(null);
  const [searchQueries, setSearchQueries] = useState<{ [key: number]: string }>({});

  const nameInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus on newly added item name input
  const focusItemNameInput = (index: number) => {
    setTimeout(() => {
      if (nameInputRefs.current[index]) {
        nameInputRefs.current[index]?.focus();
      }
    }, 50);
  };

  const handleAddItem = () => {
    const newIdx = items.length;
    setItems((prev) => [
      ...prev,
      {
        name: '',
        description: '',
        hsnCode: '',
        quantity: 1,
        unit: 'Project',
        unitPrice: 0,
        discountPercent: 0,
        gstPercent: 18,
      },
    ]);
    setActiveDropdownIndex(newIdx);
    focusItemNameInput(newIdx);
  };

  const handleDuplicateItem = (index: number) => {
    const itemToCopy = items[index];
    const newIdx = index + 1;
    const duplicated: LineItemState = {
      ...itemToCopy,
      id: undefined,
      name: `${itemToCopy.name} (Copy)`,
    };

    setItems((prev) => {
      const copy = [...prev];
      copy.splice(newIdx, 0, duplicated);
      return copy;
    });

    focusItemNameInput(newIdx);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      // Clear line instead of completely deleting if last one
      setItems([
        {
          name: '',
          description: '',
          hsnCode: '',
          quantity: 1,
          unit: 'Project',
          unitPrice: 0,
          discountPercent: 0,
          gstPercent: 18,
        },
      ]);
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFieldChange = (index: number, field: keyof LineItemState, value: any) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSelectProduct = (index: number, product: Product) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        productId: product.id,
        name: product.name,
        description: product.description || '',
        hsnCode: product.hsnCode || '',
        unit: product.unit || 'Project',
        unitPrice: product.unitPrice || 0,
        discountPercent: product.discountPercent || 0,
        gstPercent: product.gstPercent ?? 18,
      };
      return next;
    });

    // Clear search and close dropdown
    setSearchQueries((prev) => ({ ...prev, [index]: product.name }));
    setActiveDropdownIndex(null);
  };

  const handleModalProductCreated = (newProd: Product) => {
    if (onProductCreated) {
      onProductCreated(newProd);
    }

    // Auto assign to target line item or current active or append
    const targetIdx = targetItemIndexForModal !== null ? targetItemIndexForModal : items.length - 1;
    if (targetIdx >= 0 && targetIdx < items.length) {
      handleSelectProduct(targetIdx, newProd);
    } else {
      handleAddItem();
      setTimeout(() => {
        handleSelectProduct(items.length, newProd);
      }, 100);
    }

    setTargetItemIndexForModal(null);
  };

  // Close catalog dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.catalog-autocomplete-container')) {
        setActiveDropdownIndex(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-4">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <span>DOCUMENT LINE ITEMS</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            {items.length} {items.length === 1 ? 'Item' : 'Items'}
          </span>
        </h2>

        <button
          type="button"
          onClick={() => {
            setTargetItemIndexForModal(items.length - 1);
            setIsAddProdModalOpen(true);
          }}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/50 hover:bg-indigo-100 transition-all border border-indigo-200/50 dark:border-indigo-800/50"
        >
          <PackagePlus className="w-3.5 h-3.5" />
          <span>+ New Product</span>
        </button>
      </div>

      {/* LINE ITEM CARDS / ROWS */}
      <div className="space-y-3">
        {items.map((item, idx) => {
          const calculatedItem = calcResult.items[idx];
          const lineTotal = calculatedItem ? calculatedItem.totalAmount : item.quantity * item.unitPrice;
          const query = searchQueries[idx] !== undefined ? searchQueries[idx] : item.name;

          const filteredCatalog = products.filter((p) => {
            const q = query.toLowerCase().trim();
            if (!q) return true;
            return (
              p.name.toLowerCase().includes(q) ||
              (p.category && p.category.toLowerCase().includes(q)) ||
              (p.description && p.description.toLowerCase().includes(q))
            );
          });

          return (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all space-y-3"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                {/* 1. ITEM NAME / PICK PRODUCT (SEARCHABLE AUTOCOMPLETE) */}
                <div className="lg:col-span-5 relative catalog-autocomplete-container">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    ITEM NAME / PICK PRODUCT *
                  </label>

                  <div className="relative">
                    <input
                      ref={(el) => (nameInputRefs.current[idx] = el)}
                      type="text"
                      placeholder="Search services or enter item name..."
                      value={item.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        handleFieldChange(idx, 'name', val);
                        setSearchQueries((prev) => ({ ...prev, [idx]: val }));
                        setActiveDropdownIndex(idx);
                      }}
                      onFocus={() => {
                        setActiveDropdownIndex(idx);
                        setSearchQueries((prev) => ({ ...prev, [idx]: item.name }));
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/80"
                    />

                    {/* Dropdown Toggle Icon */}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveDropdownIndex(activeDropdownIndex === idx ? null : idx)
                      }
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* SEARCHABLE CATALOG DROPDOWN */}
                  {activeDropdownIndex === idx && (
                    <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-h-64 overflow-y-auto z-30 divide-y divide-slate-100 dark:divide-slate-700/50">
                      <div className="p-2 bg-slate-50 dark:bg-slate-900/60 sticky top-0 z-10 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-2">
                          Search catalog ({filteredCatalog.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setTargetItemIndexForModal(idx);
                            setActiveDropdownIndex(null);
                            setIsAddProdModalOpen(true);
                          }}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 px-2"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create New Product</span>
                        </button>
                      </div>

                      {filteredCatalog.length > 0 ? (
                        filteredCatalog.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleSelectProduct(idx, prod)}
                            className="w-full text-left p-3 hover:bg-indigo-50/80 dark:hover:bg-slate-700/80 transition-colors flex items-center justify-between gap-2 group"
                          >
                            <div className="space-y-0.5 min-w-0 flex-1">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                {prod.name}
                              </p>
                              <div className="flex items-center gap-2 text-xs">
                                {prod.category && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-[10px]">
                                    {prod.category}
                                  </span>
                                )}
                                <span className="text-slate-400">
                                  GST: {prod.gstPercent ?? 18}%
                                </span>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-sm font-black text-indigo-600 dark:text-indigo-400 block">
                                {formatCurrency(prod.unitPrice)}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400 uppercase">
                                / {prod.unit || 'Project'}
                              </span>
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="p-4 text-center">
                          <p className="text-xs text-slate-500 mb-2">No matching services found</p>
                          <button
                            type="button"
                            onClick={() => {
                              setTargetItemIndexForModal(idx);
                              setActiveDropdownIndex(null);
                              setIsAddProdModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>+ Add "{query}" to Catalog</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. QUANTITY */}
                <div className="lg:col-span-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    QTY
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    required
                    value={item.quantity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      handleFieldChange(idx, 'quantity', isNaN(val) ? 0 : val);
                    }}
                    className="w-full px-2.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/80 text-center"
                  />
                </div>

                {/* 3. UNIT */}
                <div className="lg:col-span-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    UNIT
                  </label>
                  <select
                    value={item.unit}
                    onChange={(e) => handleFieldChange(idx, 'unit', e.target.value as ProductUnit)}
                    className="w-full px-2 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/80"
                  >
                    <option value="Project">Project</option>
                    <option value="Hour">Hour</option>
                    <option value="Day">Day</option>
                    <option value="Month">Month</option>
                    <option value="Page">Page</option>
                    <option value="Item">Item</option>
                    <option value="Service">Service</option>
                    <option value="License">License</option>
                    <option value="Audit">Audit</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Set">Set</option>
                  </select>
                </div>

                {/* 4. RATE */}
                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    RATE (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={item.unitPrice}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      handleFieldChange(idx, 'unitPrice', isNaN(val) ? 0 : val);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/80 text-right"
                  />
                </div>

                {/* 5. GST % */}
                <div className="lg:col-span-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    GST
                  </label>
                  <select
                    value={item.gstPercent}
                    onChange={(e) => handleFieldChange(idx, 'gstPercent', parseFloat(e.target.value) || 0)}
                    className="w-full px-1.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/80 text-center"
                  >
                    <option value={0}>0%</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>

                {/* 6. LINE TOTAL & ACTIONS */}
                <div className="lg:col-span-1.5 flex items-center justify-between gap-2 pt-1 lg:pt-0">
                  <div className="text-right flex-1 min-w-0">
                    <span className="block text-[10px] font-extrabold uppercase text-slate-400">
                      TOTAL
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white truncate block">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Duplicate Action */}
                    <button
                      type="button"
                      title="Duplicate item line"
                      onClick={() => handleDuplicateItem(idx)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <DuplicateIcon className="w-4 h-4" />
                    </button>

                    {/* Delete Action */}
                    <button
                      type="button"
                      title="Delete item line"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* OPTIONAL ITEM DESCRIPTION */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleFieldChange(idx, 'showDescription', !item.showDescription)}
                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>{item.showDescription || item.description ? '- Hide Description' : '+ Add Description / Scope'}</span>
                </button>

                {item.discountPercent > 0 && (
                  <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md">
                    {item.discountPercent}% Disc Applied
                  </span>
                )}
              </div>

              {(item.showDescription || item.description) && (
                <div className="pt-1">
                  <textarea
                    rows={2}
                    placeholder="e.g. Responsive business website with up to 5 pages, contact form, SEO setup and deployment."
                    value={item.description || ''}
                    onChange={(e) => handleFieldChange(idx, 'description', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/80 resize-none"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ADD ANOTHER ITEM LINE BUTTON (DASHED BORDER SaaS STYLE) */}
      <button
        type="button"
        onClick={handleAddItem}
        className="w-full py-3.5 px-4 border-2 border-dashed border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-500 dark:hover:border-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-2xl text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 transition-all flex items-center justify-center gap-2 group shadow-xs active:scale-99"
      >
        <Plus className="w-4 h-4 group-hover:scale-125 transition-transform" />
        <span>+ Add Another Item Line</span>
      </button>

      {/* NEW PRODUCT MODAL */}
      <InlineProductModal
        isOpen={isAddProdModalOpen}
        onClose={() => setIsAddProdModalOpen(false)}
        onProductCreated={handleModalProductCreated}
      />
    </div>
  );
};
