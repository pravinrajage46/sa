import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { EmergencyContact } from '@/types';
import {
  UserPlus, Trash2, Phone, MessageSquare, Star, Edit2, X, Check,
  Users, ChevronRight, PhoneCall, Send,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function ContactsManager() {
  const { contacts, setContacts, location, makeEmergencyCall } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', relationship: '',
    isPrimary: false, notifyBySMS: true, notifyByCall: true,
  });

  const resetForm = () => {
    setForm({ name: '', phone: '', relationship: '', isPrimary: false, notifyBySMS: true, notifyByCall: true });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.phone.trim()) return;
    if (editingId) {
      setContacts((prev) => prev.map((c) => c.id === editingId ? { ...c, ...form } : c));
    } else {
      const newContact: EmergencyContact = {
        ...form,
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
      };
      setContacts((prev) => [...prev, newContact]);
    }
    resetForm();
  };

  const handleEdit = (contact: EmergencyContact) => {
    setForm({
      name: contact.name, phone: contact.phone, relationship: contact.relationship,
      isPrimary: contact.isPrimary, notifyBySMS: contact.notifyBySMS, notifyByCall: contact.notifyByCall,
    });
    setEditingId(contact.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  // Direct call a contact
  const handleDirectCall = (phone: string) => {
    makeEmergencyCall(phone);
  };

  // Direct SMS a contact
  const handleDirectSMS = (contact: EmergencyContact) => {
    const loc = location;
    const locationText = loc
      ? `My location: https://maps.google.com/?q=${loc.lat},${loc.lng}`
      : 'Location: Unable to determine';
    const message = `🚨 EMERGENCY from SafeRide!\n${locationText}\nTime: ${new Date().toLocaleString()}\nPlease call emergency services if needed.`;
    const smsUrl = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;

    const link = document.createElement('a');
    link.href = smsUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-500" />
            Emergency Contacts
          </h2>
          <p className="text-sm text-slate-500 mt-1">{contacts.length} contact{contacts.length !== 1 ? 's' : ''} configured</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="bg-blue-500 text-white p-2.5 rounded-xl hover:bg-blue-600 transition-colors shadow-sm"
        >
          <UserPlus className="h-5 w-5" />
        </button>
      </div>

      {/* Contact Form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-slate-800">
              {editingId ? 'Edit Contact' : 'Add New Contact'}
            </h3>
            <button onClick={resetForm} className="text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          <input
            type="text" placeholder="Full Name" value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="tel" placeholder="Phone Number (e.g., +1234567890)" value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <input
            type="text" placeholder="Relationship (e.g., Parent, Spouse)" value={form.relationship}
            onChange={(e) => setForm((p) => ({ ...p, relationship: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setForm((p) => ({ ...p, isPrimary: !p.isPrimary }))}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                form.isPrimary ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-500'
              )}
            >
              <Star className="h-3.5 w-3.5" /> Primary
            </button>
            <button
              onClick={() => setForm((p) => ({ ...p, notifyBySMS: !p.notifyBySMS }))}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                form.notifyBySMS ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
              )}
            >
              <MessageSquare className="h-3.5 w-3.5" /> SMS Alert
            </button>
            <button
              onClick={() => setForm((p) => ({ ...p, notifyByCall: !p.notifyByCall }))}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                form.notifyByCall ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              )}
            >
              <Phone className="h-3.5 w-3.5" /> Call Alert
            </button>
          </div>

          <button
            onClick={handleSave}
            disabled={!form.name.trim() || !form.phone.trim()}
            className="w-full bg-blue-500 text-white py-3 rounded-xl font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Check className="h-4 w-4" />
            {editingId ? 'Update Contact' : 'Add Contact'}
          </button>
        </div>
      )}

      {/* Contacts List */}
      <div className="space-y-2">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={cn(
                'h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0',
                contact.isPrimary ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-blue-400 to-indigo-500'
              )}>
                {contact.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-800 text-sm truncate">{contact.name}</span>
                  {contact.isPrimary && <Star className="h-3.5 w-3.5 text-yellow-500 flex-shrink-0" fill="currentColor" />}
                </div>
                <div className="text-xs text-slate-500">{contact.phone}</div>
                {contact.relationship && (
                  <div className="text-xs text-slate-400">{contact.relationship}</div>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => handleEdit(contact)} className="p-1.5 text-slate-400 hover:text-blue-500 transition-colors">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(contact.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons — actual call and SMS */}
            <div className="flex gap-2">
              <button
                onClick={() => handleDirectCall(contact.phone)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-50 text-green-700 font-medium text-sm hover:bg-green-100 transition-colors"
              >
                <PhoneCall className="h-4 w-4" />
                Call
              </button>
              <button
                onClick={() => handleDirectSMS(contact)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-medium text-sm hover:bg-blue-100 transition-colors"
              >
                <Send className="h-4 w-4" />
                SMS
              </button>
            </div>

            {/* Alert preferences */}
            <div className="mt-2 flex gap-1.5">
              {contact.notifyBySMS && (
                <span className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                  <MessageSquare className="h-2.5 w-2.5" /> Auto SMS
                </span>
              )}
              {contact.notifyByCall && (
                <span className="flex items-center gap-1 text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                  <Phone className="h-2.5 w-2.5" /> Auto Call
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {contacts.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-medium text-slate-500">No contacts yet</h3>
          <p className="text-sm text-slate-400 mt-1">Add emergency contacts to enable alerts</p>
        </div>
      )}

      {/* Info */}
      <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
        <h4 className="font-semibold text-blue-800 text-sm mb-2 flex items-center gap-2">
          <ChevronRight className="h-4 w-4" />
          How it works
        </h4>
        <ul className="text-xs text-blue-700 space-y-1.5">
          <li>• <strong>Call button</strong> opens your phone dialer to call the contact directly</li>
          <li>• <strong>SMS button</strong> opens your messaging app with emergency message & GPS location</li>
          <li>• <strong>Auto SMS/Call badges</strong> mean the contact is notified automatically during emergencies</li>
          <li>• <strong>Primary contacts</strong> are called first during auto-call</li>
        </ul>
      </div>
    </div>
  );
}
