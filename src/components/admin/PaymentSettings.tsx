import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../../context/StoreContext';
import { resolveImageUrl, DEFAULT_PLACEHOLDER_IMAGE } from '../../lib/api';
import type { PaymentMethod } from '../../types/paymentMethod';
import {
  Loader2,
  Plus,
  Edit2,
  Trash2,
  Upload,
  X,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';

type PaymentFormState = Omit<PaymentMethod, '_id' | 'createdAt' | 'updatedAt'>;

const EMPTY_FORM: PaymentFormState = {
  methodName: '',
  holderName: '',
  accountNumber: '',
  accountType: 'Personal',
  logoUrl: '',
  instructions: '',
  status: 'active',
  displayOrder: 0,
};

export const PaymentSettings: React.FC = () => {
  const { addToast } = useStore();
  const token =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('mc_admin_token') || localStorage.getItem('mc_admin_token')
      : null;

  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PaymentFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<PaymentMethod | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMethods = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payment-methods?all=true', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMethods(data.methods || []);
      } else {
        throw new Error(data.error || 'Failed to load payment methods');
      }
    } catch (err: any) {
      addToast('Error', err.message, 'warning');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMethods();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: methods.length + 1 });
    setIsModalOpen(true);
  };

  const openEditModal = (m: PaymentMethod) => {
    setEditingId(m._id || null);
    setForm({
      methodName: m.methodName || '',
      holderName: m.holderName || '',
      accountNumber: m.accountNumber || '',
      accountType: m.accountType || 'Personal',
      logoUrl: m.logoUrl || '',
      instructions: m.instructions || '',
      status: m.status || 'active',
      displayOrder: m.displayOrder ?? 0,
    });
    setIsModalOpen(true);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingLogo(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const rawUrl = String(reader.result || '');
          const img = new Image();
          img.onload = () => {
            const maxDim = 256;
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            const w = Math.max(1, Math.round((img.width || maxDim) * scale));
            const h = Math.max(1, Math.round((img.height || maxDim) * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(rawUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/png'));
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        };
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
      setForm(prev => ({ ...prev, logoUrl: dataUrl }));
      addToast('Logo Ready', 'Logo preview updated. Click Save Changes to apply.');
    } catch (err: any) {
      addToast('Upload Failed', err.message, 'warning');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.methodName.trim() || !form.accountNumber.trim()) {
      addToast('Missing Fields', 'Method name and account number are required', 'warning');
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/payment-methods/${editingId}` : '/api/payment-methods';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast(
          editingId ? 'Updated' : 'Added',
          `${form.methodName} saved successfully`
        );
        setIsModalOpen(false);
        fetchMethods();
      } else {
        throw new Error(data.error || 'Failed to save payment method');
      }
    } catch (err: any) {
      addToast('Save Failed', err.message, 'warning');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/payment-methods/${deleteTarget._id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast('Deleted', `${deleteTarget.methodName} removed`);
        setDeleteTarget(null);
        fetchMethods();
      } else {
        throw new Error(data.error || 'Failed to delete payment method');
      }
    } catch (err: any) {
      addToast('Delete Failed', err.message, 'warning');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Payment Settings</h2>
            <p className="text-xs text-slate-500">
              Manage bKash, Nagad, Rocket, Upay logos, numbers &amp; checkout instructions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Payment Method</span>
        </button>
      </div>

      {/* Methods List */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : methods.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center">
          <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-1">No payment methods configured</h3>
          <p className="text-xs text-slate-500 mb-4">
            Click &quot;Add Payment Method&quot; to add bKash, Nagad, Rocket, or Upay.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer"
          >
            Add First Payment Method
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {methods.map(m => (
            <div
              key={m._id || m.methodName}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {m.logoUrl ? (
                      <img
                        src={resolveImageUrl(m.logoUrl)}
                        alt={m.methodName}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = DEFAULT_PLACEHOLDER_IMAGE;
                        }}
                      />
                    ) : (
                      <CreditCard className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-sm text-slate-900 truncate">{m.methodName}</div>
                    <div className="text-xs font-mono font-bold text-blue-700 mt-0.5">
                      {m.accountNumber}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {m.holderName || 'Store Account'} • {m.accountType || 'Personal'}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${m.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                >
                  {m.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>

              {m.instructions && (
                <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 line-clamp-2">
                  {m.instructions}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <span className="text-[11px] font-mono text-slate-400">
                  Order: #{m.displayOrder ?? 0}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 relative">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-900">
                  {editingId ? `Edit ${form.methodName || 'Payment Method'}` : 'Add Payment Method'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Method Name *</label>
                    <input
                      type="text"
                      required
                      value={form.methodName}
                      onChange={e => setForm({ ...form, methodName: e.target.value })}
                      placeholder="e.g. bKash, Nagad, Rocket"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Account Number *</label>
                    <input
                      type="text"
                      required
                      value={form.accountNumber}
                      onChange={e => setForm({ ...form, accountNumber: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={form.holderName}
                      onChange={e => setForm({ ...form, holderName: e.target.value })}
                      placeholder="e.g. My Computer"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Account Type</label>
                    <select
                      value={form.accountType}
                      onChange={e => setForm({ ...form, accountType: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold focus:border-blue-600 cursor-pointer"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Merchant">Merchant</option>
                      <option value="Agent">Agent</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Logo Upload & Preview */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Logo / Icon</label>
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                      {form.logoUrl ? (
                        <img
                          src={resolveImageUrl(form.logoUrl)}
                          alt="Preview"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.onerror = null;
                            target.src = DEFAULT_PLACEHOLDER_IMAGE;
                          }}
                        />
                      ) : (
                        <CreditCard className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer">
                        {uploadingLogo ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>{uploadingLogo ? 'Uploading...' : 'Upload Logo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {form.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, logoUrl: '' })}
                          className="ml-2 text-red-600 font-bold hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Instructions</label>
                  <textarea
                    rows={3}
                    value={form.instructions}
                    onChange={e => setForm({ ...form, instructions: e.target.value })}
                    placeholder="Instructions shown to customers at checkout..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={e => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold focus:border-blue-600 cursor-pointer"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Display Order</label>
                    <input
                      type="number"
                      value={form.displayOrder}
                      onChange={e => setForm({ ...form, displayOrder: Number(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-2 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingId ? 'Save Changes' : 'Add Method'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {deleteTarget &&
        createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3 border border-red-100">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-slate-900 mb-1">Delete {deleteTarget.methodName}?</h3>
              <p className="text-xs text-slate-500 mb-5">
                This will remove {deleteTarget.methodName} ({deleteTarget.accountNumber}) from checkout.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
