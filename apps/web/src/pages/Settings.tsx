import { useState, useEffect } from 'react';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Settings } from '@coaching/shared';

export function Settings() {
  const [savingInstitute, setSavingInstitute] = useState(false);
  const [savingAcademic, setSavingAcademic] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [savingNotification, setSavingNotification] = useState(false);
  const toastRef = { current: null as any };

  const [settings, setSettings] = useState<Partial<Settings>>({});
  const [academic, setAcademic] = useState({ current_session: '', current_semester: '', class_start_time: null as Date | null, class_end_time: null as Date | null });
  const [payment, setPayment] = useState({ currency: '৳', late_fee: 0, discount_percentage: 0 });
  const [notification, setNotification] = useState({ sms_enabled: false, email_enabled: false, payment_reminder: true, reminder_days: 3 });

  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  useEffect(() => { loadSettings(); }, []);

  const loadSettings = async () => {
    try {
      const response = await api.getSettings();
      const s: any = response || {};
      setSettings({ institute_name: s.institute_name || '', institute_address: s.institute_address || '', institute_phone: s.institute_phone || '', institute_email: s.institute_email || '' });
      setAcademic({
        current_session: s.current_session || '', current_semester: s.current_semester || '',
        class_start_time: s.class_start_time ? new Date(`1970-01-01T${s.class_start_time}`) : null,
        class_end_time: s.class_end_time ? new Date(`1970-01-01T${s.class_end_time}`) : null,
      });
      setPayment({ currency: s.currency || '৳', late_fee: Number(s.late_fee) || 0, discount_percentage: Number(s.discount_percentage) || 0 });
      setNotification({ sms_enabled: Boolean(s.sms_enabled), email_enabled: Boolean(s.email_enabled), payment_reminder: Boolean(s.payment_reminder), reminder_days: Number(s.reminder_days) || 3 });
    } catch { showToast('error', 'Failed to load settings.'); }
  };

  const saveInstitute = async () => {
    setSavingInstitute(true);
    try { await api.saveSettings({ ...settings, section: 'institute' }); showToast('success', 'Institute settings saved.'); }
    catch { showToast('error', 'Failed to save settings.'); }
    finally { setSavingInstitute(false); }
  };

  const saveAcademic = async () => {
    setSavingAcademic(true);
    try {
      const data: Record<string, any> = { ...academic };
      if (academic.class_start_time instanceof Date) data.class_start_time = academic.class_start_time.toTimeString().slice(0, 5);
      if (academic.class_end_time instanceof Date) data.class_end_time = academic.class_end_time.toTimeString().slice(0, 5);
      await api.saveSettings({ ...data, section: 'academic' }); showToast('success', 'Academic settings saved.');
    } catch { showToast('error', 'Failed to save settings.'); }
    finally { setSavingAcademic(false); }
  };

  const savePayment = async () => {
    setSavingPayment(true);
    try { await api.saveSettings({ ...payment, section: 'payment' }); showToast('success', 'Payment settings saved.'); }
    catch { showToast('error', 'Failed to save settings.'); }
    finally { setSavingPayment(false); }
  };

  const saveNotification = async () => {
    setSavingNotification(true);
    try { await api.saveSettings({ ...notification, section: 'notification' }); showToast('success', 'Notification settings saved.'); }
    catch { showToast('error', 'Failed to save settings.'); }
    finally { setSavingNotification(false); }
  };

  const cardClass = "bg-white rounded-lg p-6 border border-slate-200";
  const section = (icon: string, title: string, content: React.ReactNode, saving: boolean, onSave: () => void) => (
    <div className={cardClass}>
      <div className="flex items-center gap-2 text-base mb-4 font-semibold"><i className={`pi ${icon} text-indigo-500`}></i>{title}</div>
      {content}
      <Button label="Save" className="mt-4" onClick={onSave} loading={saving} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="mb-6"><h2 className="text-2xl font-bold text-gray-800">Settings</h2><p className="text-gray-500">Configure application settings</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {section('pi-building', 'Institute Information', (
          <div className="flex flex-col gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Institute Name</label><InputText value={settings.institute_name || ''} onChange={(e) => setSettings({ ...settings, institute_name: e.target.value })} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Address</label><InputTextarea value={settings.institute_address || ''} onChange={(e) => setSettings({ ...settings, institute_address: e.target.value })} rows={2} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Phone</label><InputText value={settings.institute_phone || ''} onChange={(e) => setSettings({ ...settings, institute_phone: e.target.value })} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Email</label><InputText value={settings.institute_email || ''} onChange={(e) => setSettings({ ...settings, institute_email: e.target.value })} className="w-full" /></div>
          </div>
        ), savingInstitute, saveInstitute)}
        {section('pi-calendar', 'Academic Settings', (
          <div className="flex flex-col gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Current Session</label><InputText value={academic.current_session} onChange={(e) => setAcademic({ ...academic, current_session: e.target.value })} className="w-full" placeholder="e.g., 2025-2026" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Current Semester/Term</label><InputText value={academic.current_semester} onChange={(e) => setAcademic({ ...academic, current_semester: e.target.value })} className="w-full" placeholder="e.g., Spring 2026" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Class Start Time</label><Calendar value={academic.class_start_time} onChange={(e: any) => setAcademic({ ...academic, class_start_time: e.value })} showTime hourFormat="24" className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Class End Time</label><Calendar value={academic.class_end_time} onChange={(e: any) => setAcademic({ ...academic, class_end_time: e.value })} showTime hourFormat="24" className="w-full" /></div>
          </div>
        ), savingAcademic, saveAcademic)}
        {section('pi-dollar', 'Payment Settings', (
          <div className="flex flex-col gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Currency Symbol</label><InputText value={payment.currency} onChange={(e) => setPayment({ ...payment, currency: e.target.value })} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Late Fee (per day)</label><InputNumber value={payment.late_fee} onChange={(e) => setPayment({ ...payment, late_fee: e.value || 0 })} className="w-full" min={0} /></div>
            <div><label className="font-medium text-slate-700 text-sm">Default Discount (%)</label><InputNumber value={payment.discount_percentage} onChange={(e) => setPayment({ ...payment, discount_percentage: e.value || 0 })} className="w-full" min={0} max={100} /></div>
          </div>
        ), savingPayment, savePayment)}
        {section('pi-bell', 'Notification Settings', (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2"><Checkbox inputId="sms" checked={notification.sms_enabled} onChange={(e) => setNotification({ ...notification, sms_enabled: Boolean(e.checked) })} /><label htmlFor="sms" className="font-medium text-slate-700 text-sm cursor-pointer">Enable SMS Notifications</label></div>
            <div className="flex items-center gap-2"><Checkbox inputId="email" checked={notification.email_enabled} onChange={(e) => setNotification({ ...notification, email_enabled: Boolean(e.checked) })} /><label htmlFor="email" className="font-medium text-slate-700 text-sm cursor-pointer">Enable Email Notifications</label></div>
            <div className="flex items-center gap-2"><Checkbox inputId="reminder" checked={notification.payment_reminder} onChange={(e) => setNotification({ ...notification, payment_reminder: Boolean(e.checked) })} /><label htmlFor="reminder" className="font-medium text-slate-700 text-sm cursor-pointer">Send Payment Reminders</label></div>
            <div><label className="font-medium text-slate-700 text-sm">Reminder Days Before Due</label><InputNumber value={notification.reminder_days} onChange={(e) => setNotification({ ...notification, reminder_days: e.value || 3 })} className="w-full" min={1} max={30} /></div>
          </div>
        ), savingNotification, saveNotification)}
      </div>
    </div>
  );
}