
import React, { useState } from 'react';
import { EmployerProfile } from '../types';
import { Plus, Trash2, Edit2, Check, X, Building2 } from 'lucide-react';

interface EmployerFormProps {
  employers: EmployerProfile[];
  onSave: (employers: EmployerProfile[]) => void;
  canAddMultiple: boolean;
}

export const EmployerForm: React.FC<EmployerFormProps> = ({ employers, onSave, canAddMultiple }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployerProfile>({
    id: '', managerName: '', managerEmail: '', managerPhone: '', companyName: ''
  });

  const startAdd = () => {
    if (!canAddMultiple && employers.length >= 1) {
      alert("Free plan is limited to one employer. Upgrade to Pro for multiple job support!");
      return;
    }
    setFormData({ id: Math.random().toString(36).substr(2, 9), managerName: '', managerEmail: '', managerPhone: '', companyName: '' });
    setEditingId('new');
  };

  const startEdit = (emp: EmployerProfile) => {
    setFormData(emp);
    setEditingId(emp.id);
  };

  const handleSave = () => {
    if (!formData.managerName || !formData.companyName) return;
    let newEmployers = [...employers];
    if (editingId === 'new') {
      newEmployers.push(formData);
    } else {
      newEmployers = newEmployers.map(e => e.id === editingId ? formData : e);
    }
    onSave(newEmployers);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    onSave(employers.filter(e => e.id !== id));
  };

  if (editingId) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        <h3 className="font-bold text-slate-800">{editingId === 'new' ? 'Add New Employer' : 'Edit Employer'}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name</label>
            <input
              className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              placeholder="Google, ACME Corp, etc."
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Manager's Name</label>
            <input
              className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.managerName}
              onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Manager's Email</label>
            <input
              className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.managerEmail}
              onChange={(e) => setFormData({ ...formData, managerEmail: e.target.value })}
              placeholder="jane@company.com"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Manager's Phone (Optional)</label>
            <input
              className="w-full px-4 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.managerPhone}
              onChange={(e) => setFormData({ ...formData, managerPhone: e.target.value })}
              placeholder="+1 234 567 890"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setEditingId(null)} className="flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold"><X size={18} /> Cancel</button>
          <button onClick={handleSave} className="flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold"><Check size={18} /> Save</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Saved Employers</h3>
        <button onClick={startAdd} className="flex items-center gap-1 text-blue-600 text-sm font-bold hover:underline">
          <Plus size={16} /> Add New
        </button>
      </div>

      <div className="space-y-3">
        {employers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <Building2 className="mx-auto text-slate-200 mb-2" size={48} />
            <p className="text-slate-400 text-sm">No employers saved yet</p>
          </div>
        ) : (
          employers.map(emp => (
            <div key={emp.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-between items-center shadow-sm">
              <div>
                <p className="font-bold text-slate-900">{emp.companyName}</p>
                <p className="text-xs text-slate-500">{emp.managerName} • {emp.managerEmail}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(emp)} className="p-2 text-slate-400 hover:text-blue-500"><Edit2 size={18} /></button>
                <button onClick={() => handleDelete(emp.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
