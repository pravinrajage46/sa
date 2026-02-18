import { useState } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { Dashboard } from '@/components/Dashboard';
import { PanicButton } from '@/components/PanicButton';
import { ContactsManager } from '@/components/ContactsManager';
import { MapView } from '@/components/MapView';
import { AlertsView } from '@/components/AlertsView';
import { SettingsView } from '@/components/SettingsView';
import type { TabType } from '@/types';
import { cn } from '@/utils/cn';
import {
  LayoutDashboard, ShieldAlert, Users, Map, Bell, Settings,
  Wifi, WifiOff, HardHat, Battery, MapPin, MapPinOff, Loader2,
} from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const { esp32, alerts, panicActive, location, locationStatus } = useApp();

  const unreadAlerts = alerts.filter((a) => Date.now() - a.timestamp < 3600000).length;

  const tabs: { id: TabType; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'map', label: 'Map', icon: Map },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-sm">
              <ShieldAlert className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">SafeRide</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">Emergency Response</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Location Status */}
            <div className={cn(
              'flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium',
              location ? 'bg-green-50 text-green-700' :
                locationStatus === 'loading' ? 'bg-blue-50 text-blue-600' :
                  'bg-red-50 text-red-600'
            )}>
              {location ? (
                <MapPin className="h-3.5 w-3.5" />
              ) : locationStatus === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MapPinOff className="h-3.5 w-3.5" />
              )}
            </div>

            {/* ESP32 Status */}
            <div className={cn(
              'flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium',
              esp32.connected
                ? esp32.simulationMode ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'
                : esp32.connecting ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
            )}>
              {esp32.connected ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : esp32.connecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {esp32.simulationMode && <span className="text-[10px]">SIM</span>}
            </div>

            {/* Quick stats when connected */}
            {esp32.connected && (
              <>
                <div className={cn(
                  'flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium',
                  esp32.helmetOn ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                )}>
                  <HardHat className="h-3.5 w-3.5" />
                </div>
                <div className={cn(
                  'flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium',
                  esp32.batteryPercentage > 20 ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-600'
                )}>
                  <Battery className="h-3.5 w-3.5" />
                  <span>{esp32.batteryPercentage}%</span>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'contacts' && <ContactsManager />}
        {activeTab === 'map' && <MapView />}
        {activeTab === 'alerts' && <AlertsView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Floating Panic Button */}
      {activeTab !== 'dashboard' && !panicActive && (
        <button
          onClick={() => setActiveTab('dashboard')}
          className="fixed bottom-24 right-4 z-30 h-14 w-14 rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg shadow-red-200 flex items-center justify-center hover:shadow-xl hover:scale-105 transition-all"
        >
          <ShieldAlert className="h-6 w-6" />
        </button>
      )}

      {/* Panic Button Tab */}
      {activeTab === 'dashboard' && <PanicButton />}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-slate-200/50">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2 px-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all relative',
                  isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                )}
              >
                <div className="relative">
                  <Icon className={cn('h-5 w-5', isActive && 'stroke-[2.5px]')} />
                  {tab.id === 'alerts' && unreadAlerts > 0 && (
                    <span className="absolute -top-1 -right-1.5 h-4 min-w-[16px] rounded-full bg-red-500 text-[9px] text-white font-bold flex items-center justify-center px-1">
                      {unreadAlerts > 9 ? '9+' : unreadAlerts}
                    </span>
                  )}
                </div>
                <span className={cn('text-[10px] font-medium', isActive && 'font-semibold')}>{tab.label}</span>
                {isActive && <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-blue-500" />}
              </button>
            );
          })}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
