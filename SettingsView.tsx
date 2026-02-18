import { useApp } from '@/context/AppContext';
import {
  Settings, Phone, MessageSquare, Clock, Shield, Volume2, VolumeX,
  Sliders, MapPin, Smartphone, Cpu, Download, ChevronRight,
  Bluetooth, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function SettingsView() {
  const {
    settings, setSettings, esp32, addAlert, bleAvailable,
    contacts, sendEmergencySMS, makeEmergencyCall, location,
  } = useApp();

  const Toggle = ({ enabled, onChange }: { enabled: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={cn(
        'relative inline-flex h-7 w-12 items-center rounded-full transition-colors flex-shrink-0',
        enabled ? 'bg-blue-500' : 'bg-slate-300'
      )}
    >
      <span className={cn(
        'inline-block h-5 w-5 rounded-full bg-white shadow-sm transform transition-transform',
        enabled ? 'translate-x-6' : 'translate-x-1'
      )} />
    </button>
  );

  const simulateAccident = () => {
    addAlert({
      type: 'accident',
      message: '⚠️ SIMULATED ACCIDENT DETECTED! Impact force exceeded threshold. Emergency protocol initiated.',
      contactsNotified: [],
      status: 'sent',
    });

    // Also trigger real SMS/Call if enabled
    if (settings.autoSMSEnabled) {
      const smsContacts = contacts.filter((c) => c.notifyBySMS);
      if (smsContacts.length > 0) {
        sendEmergencySMS(smsContacts);
      }
    }

    if (settings.autoCallEnabled) {
      const primaryContact = contacts.find((c) => c.isPrimary && c.notifyByCall);
      if (primaryContact) {
        setTimeout(() => {
          makeEmergencyCall(primaryContact.phone);
        }, 1000);
      }
    }
  };

  const testSMS = () => {
    const smsContacts = contacts.filter((c) => c.notifyBySMS);
    if (smsContacts.length === 0) {
      addAlert({
        type: 'system',
        message: 'No contacts configured for SMS. Add contacts with SMS enabled first.',
        contactsNotified: [],
        status: 'failed',
      });
      return;
    }
    sendEmergencySMS(smsContacts);
  };

  const testCall = () => {
    const callContact = contacts.find((c) => c.notifyByCall);
    if (!callContact) {
      addAlert({
        type: 'system',
        message: 'No contacts configured for calls. Add contacts with Call enabled first.',
        contactsNotified: [],
        status: 'failed',
      });
      return;
    }
    makeEmergencyCall(callContact.phone);
  };

  return (
    <div className="p-4 pb-24 space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="h-6 w-6 text-slate-500" />
          Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">Configure your safety preferences</p>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-500" />
            System Status
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Bluetooth className="h-5 w-5 text-blue-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">Web Bluetooth</span>
                <p className="text-xs text-slate-400">Required for ESP32 BLE connection</p>
              </div>
            </div>
            <span className={cn(
              'text-xs font-medium px-2.5 py-1 rounded-full',
              bleAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
            )}>
              {bleAvailable ? '✅ Available' : '❌ Unavailable'}
            </span>
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-red-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">GPS Location</span>
                <p className="text-xs text-slate-400">
                  {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Not acquired'}
                </p>
              </div>
            </div>
            <span className={cn(
              'text-xs font-medium px-2.5 py-1 rounded-full',
              location ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            )}>
              {location ? '✅ Active' : '⚠️ Inactive'}
            </span>
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-slate-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">ESP32 Device</span>
                <p className="text-xs text-slate-400">{esp32.deviceName || 'Not connected'}</p>
              </div>
            </div>
            <span className={cn(
              'text-xs font-medium px-2.5 py-1 rounded-full',
              esp32.connected
                ? esp32.simulationMode ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                : 'bg-slate-200 text-slate-500'
            )}>
              {esp32.connected ? (esp32.simulationMode ? '⚠️ Simulated' : '✅ Connected') : '⬚ Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Alert Settings */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-500" />
            Emergency Alerts
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-green-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">Auto-Call</span>
                <p className="text-xs text-slate-400">Open phone dialer automatically on emergency</p>
              </div>
            </div>
            <Toggle
              enabled={settings.autoCallEnabled}
              onChange={() => setSettings((p) => ({ ...p, autoCallEnabled: !p.autoCallEnabled }))}
            />
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">Auto-SMS</span>
                <p className="text-xs text-slate-400">Open SMS app with emergency message automatically</p>
              </div>
            </div>
            <Toggle
              enabled={settings.autoSMSEnabled}
              onChange={() => setSettings((p) => ({ ...p, autoSMSEnabled: !p.autoSMSEnabled }))}
            />
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-red-500" />
              <div>
                <span className="text-sm font-medium text-slate-700">Location in Alerts</span>
                <p className="text-xs text-slate-400">Include GPS coordinates in emergency messages</p>
              </div>
            </div>
            <Toggle
              enabled={settings.locationSharingEnabled}
              onChange={() => setSettings((p) => ({ ...p, locationSharingEnabled: !p.locationSharingEnabled }))}
            />
          </div>
        </div>
      </div>

      {/* Countdown */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-orange-500" />
            Safety Timer
          </h3>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-700">Cancel Window</span>
            <span className="text-sm font-bold text-blue-600">{settings.countdownSeconds}s</span>
          </div>
          <input
            type="range" min="5" max="30"
            value={settings.countdownSeconds}
            onChange={(e) => setSettings((p) => ({ ...p, countdownSeconds: parseInt(e.target.value) }))}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>5s (faster)</span>
            <span>30s (safer)</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Time to cancel before emergency alerts are sent. Longer = fewer accidental triggers.
          </p>
        </div>
      </div>

      {/* Quiet Hours */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            {settings.quietHoursEnabled ? <VolumeX className="h-4 w-4 text-purple-500" /> : <Volume2 className="h-4 w-4 text-purple-500" />}
            Quiet Hours (DND)
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between p-4">
            <div>
              <span className="text-sm font-medium text-slate-700">Enable Quiet Hours</span>
              <p className="text-xs text-slate-400">Only critical alerts during quiet hours</p>
            </div>
            <Toggle
              enabled={settings.quietHoursEnabled}
              onChange={() => setSettings((p) => ({ ...p, quietHoursEnabled: !p.quietHoursEnabled }))}
            />
          </div>
          {settings.quietHoursEnabled && (
            <div className="p-4 flex items-center gap-4">
              <div className="flex-1">
                <label className="text-xs text-slate-500 block mb-1">Start</label>
                <input
                  type="time" value={settings.quietHoursStart}
                  onChange={(e) => setSettings((p) => ({ ...p, quietHoursStart: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-slate-500 block mb-1">End</label>
                <input
                  type="time" value={settings.quietHoursEnd}
                  onChange={(e) => setSettings((p) => ({ ...p, quietHoursEnd: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sensitivity */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            <Sliders className="h-4 w-4 text-teal-500" />
            Accident Detection
          </h3>
        </div>
        <div className="p-4">
          <span className="text-sm font-medium text-slate-700 block mb-3">Impact Sensitivity</span>
          <div className="grid grid-cols-3 gap-2">
            {(['low', 'medium', 'high'] as const).map((level) => (
              <button
                key={level}
                onClick={() => setSettings((p) => ({ ...p, accidentSensitivity: level }))}
                className={cn(
                  'py-2.5 rounded-xl text-sm font-medium capitalize transition-all',
                  settings.accidentSensitivity === level
                    ? 'bg-blue-500 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                {level}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {settings.accidentSensitivity === 'low' && 'Only severe impacts will trigger alerts'}
            {settings.accidentSensitivity === 'medium' && 'Balanced detection for most situations'}
            {settings.accidentSensitivity === 'high' && 'Sensitive detection, may cause false alerts'}
          </p>
        </div>
      </div>

      {/* Test & Debug */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-slate-500" />
            Testing & Verification
          </h3>
        </div>
        <div className="p-4 space-y-2">
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 mb-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">
                <strong>Warning:</strong> Test buttons below will attempt to open your phone's SMS app and dialer for real. Use with caution.
              </p>
            </div>
          </div>

          <button
            onClick={testSMS}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium text-blue-700">Test SMS (opens SMS app)</span>
            </div>
            <ChevronRight className="h-4 w-4 text-blue-400" />
          </button>

          <button
            onClick={testCall}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium text-green-700">Test Call (opens dialer)</span>
            </div>
            <ChevronRight className="h-4 w-4 text-green-400" />
          </button>

          <button
            onClick={simulateAccident}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-red-50 hover:bg-red-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium text-red-700">Simulate Accident (triggers SMS + Call)</span>
            </div>
            <ChevronRight className="h-4 w-4 text-red-400" />
          </button>

          <div className="mt-2 flex items-center gap-2 p-3 rounded-xl bg-slate-50">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-xs text-slate-600">
              SMS uses <code className="bg-slate-200 px-1 rounded">sms:</code> protocol • Calls use <code className="bg-slate-200 px-1 rounded">tel:</code> protocol
            </span>
          </div>
        </div>
      </div>

      {/* APK Deployment Guide */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
        <h3 className="font-bold text-indigo-800 mb-3 flex items-center gap-2">
          <Download className="h-5 w-5" />
          Deploy as Android APK
        </h3>
        <div className="space-y-3 text-sm text-indigo-700">
          <div className="bg-white/60 rounded-xl p-3">
            <p className="font-semibold mb-1">Capacitor (Recommended)</p>
            <ol className="text-xs space-y-1 list-decimal list-inside">
              <li>Install: <code className="bg-indigo-100 px-1 rounded">npm i @capacitor/core @capacitor/cli</code></li>
              <li>Init: <code className="bg-indigo-100 px-1 rounded">npx cap init SafeRide com.saferide.app --web-dir dist</code></li>
              <li>Add Android: <code className="bg-indigo-100 px-1 rounded">npx cap add android</code></li>
              <li>Build: <code className="bg-indigo-100 px-1 rounded">npm run build</code></li>
              <li>Sync: <code className="bg-indigo-100 px-1 rounded">npx cap sync</code></li>
              <li>Open: <code className="bg-indigo-100 px-1 rounded">npx cap open android</code></li>
              <li>Build APK in Android Studio</li>
            </ol>
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <p className="font-semibold mb-1">Native Plugins for Full Functionality</p>
            <ul className="text-xs space-y-1">
              <li>• <code className="bg-indigo-100 px-1 rounded">@capacitor/geolocation</code> — GPS</li>
              <li>• <code className="bg-indigo-100 px-1 rounded">@capawesome-team/capacitor-bluetooth-low-energy</code> — ESP32 BLE</li>
              <li>• <code className="bg-indigo-100 px-1 rounded">capacitor-sms</code> — Send SMS programmatically</li>
              <li>• <code className="bg-indigo-100 px-1 rounded">@nicl/capacitor-call-number</code> — Auto-dial</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 py-4">
        SafeRide Emergency Response System v2.0
      </div>
    </div>
  );
}
