import { useApp } from '@/context/AppContext';
import {
  Bluetooth, BluetoothOff, Battery, BatteryWarning, Shield, ShieldOff,
  Wifi, Thermometer, Gauge, HardHat, AlertTriangle, CheckCircle2,
  MapPin, Zap, Phone, MessageSquare, Loader2, MonitorSmartphone,
  WifiOff, Navigation,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function Dashboard() {
  const {
    esp32, connectESP32, disconnectESP32, startSimulation,
    location, locationStatus, panicActive, bleAvailable,
    contacts, sendEmergencySMS, makeEmergencyCall, requestLocation,
    setEsp32,
  } = useApp();

  const batteryColor = esp32.batteryPercentage > 50 ? 'text-green-500' : esp32.batteryPercentage > 20 ? 'text-yellow-500' : 'text-red-500';
  const batteryBg = esp32.batteryPercentage > 50 ? 'bg-green-500' : esp32.batteryPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500';

  const callContacts = contacts.filter((c) => c.notifyByCall);
  const smsContacts = contacts.filter((c) => c.notifyBySMS);

  return (
    <div className="space-y-4 p-4 pb-24">
      {/* Status Banner */}
      <div className={cn(
        'rounded-2xl p-4 text-white shadow-lg',
        panicActive ? 'bg-gradient-to-r from-red-600 to-red-500 animate-pulse' :
          esp32.connected ? 'bg-gradient-to-r from-emerald-600 to-teal-500' :
            'bg-gradient-to-r from-slate-600 to-slate-500'
      )}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              {panicActive ? '🚨 EMERGENCY ACTIVE' : esp32.connected ? '✅ System Active' : '⚠️ Not Connected'}
            </h2>
            <p className="text-sm opacity-90">
              {panicActive ? 'Emergency contacts have been notified' :
                esp32.connected
                  ? `${esp32.simulationMode ? '⚠️ SIMULATION MODE' : `${esp32.deviceName} connected`} • Monitoring active`
                  : 'Connect your ESP32 via Bluetooth or start simulation'}
            </p>
          </div>
          <div className={cn(
            'h-12 w-12 rounded-full flex items-center justify-center',
            panicActive ? 'bg-white/20' : esp32.connected ? 'bg-white/20' : 'bg-white/10'
          )}>
            {panicActive ? <AlertTriangle className="h-6 w-6" /> :
              esp32.connected ? <Shield className="h-6 w-6" /> :
                <ShieldOff className="h-6 w-6" />}
          </div>
        </div>
      </div>

      {/* ESP32 Connection Card */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {esp32.connecting ? (
              <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
            ) : esp32.connected ? (
              <Bluetooth className="h-5 w-5 text-blue-500" />
            ) : (
              <BluetoothOff className="h-5 w-5 text-slate-400" />
            )}
            <div>
              <span className="font-semibold text-slate-800">ESP32 Device</span>
              {esp32.connected && esp32.simulationMode && (
                <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] rounded-full font-bold uppercase">
                  Simulated
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Connection Status */}
        {!esp32.connected && !esp32.connecting && (
          <div className="space-y-2">
            {/* BLE Status */}
            <div className={cn(
              'flex items-center gap-2 text-xs p-2 rounded-lg',
              bleAvailable ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
            )}>
              {bleAvailable ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Web Bluetooth available — ready to scan</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Web Bluetooth unavailable — use Chrome on Android, or simulation mode</span>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={connectESP32}
                className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <Bluetooth className="h-4 w-4" />
                Connect via BLE
              </button>
              <button
                onClick={startSimulation}
                className="flex-1 bg-amber-100 text-amber-700 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-200 transition-colors flex items-center justify-center gap-2"
              >
                <MonitorSmartphone className="h-4 w-4" />
                Simulate
              </button>
            </div>
          </div>
        )}

        {esp32.connecting && (
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
            <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
            <div>
              <p className="text-sm font-medium text-blue-700">Scanning for devices...</p>
              <p className="text-xs text-blue-500">Select your ESP32 from the browser popup</p>
            </div>
          </div>
        )}

        {esp32.connected && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2 rounded-lg">
              <div className="flex items-center gap-2">
                {esp32.simulationMode ? (
                  <WifiOff className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Wifi className="h-3.5 w-3.5 text-green-500" />
                )}
                <span>
                  {esp32.simulationMode ? 'Simulation Mode' : `Device: ${esp32.deviceName}`}
                </span>
                <span className="text-slate-300">•</span>
                <span>Signal: {Math.round(esp32.signalStrength)}%</span>
              </div>
              <span>{new Date(esp32.lastUpdate).toLocaleTimeString()}</span>
            </div>
            <button
              onClick={disconnectESP32}
              className="w-full bg-red-50 text-red-600 py-2 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
            >
              {esp32.simulationMode ? 'Stop Simulation' : 'Disconnect'}
            </button>
          </div>
        )}
      </div>

      {/* Stats Grid — only shown when connected */}
      {esp32.connected && (
        <div className="grid grid-cols-2 gap-3">
          {/* Battery */}
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              {esp32.batteryPercentage > 20 ?
                <Battery className={cn('h-5 w-5', batteryColor)} /> :
                <BatteryWarning className="h-5 w-5 text-red-500 animate-pulse" />}
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Battery</span>
            </div>
            <div className={cn('text-2xl font-bold', batteryColor)}>
              {esp32.batteryPercentage}%
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className={cn('h-full rounded-full transition-all duration-1000', batteryBg)} style={{ width: `${esp32.batteryPercentage}%` }} />
            </div>
          </div>

          {/* Helmet */}
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <HardHat className={cn('h-5 w-5', esp32.helmetOn ? 'text-green-500' : 'text-red-500')} />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Helmet</span>
            </div>
            <div className={cn('text-2xl font-bold', esp32.helmetOn ? 'text-green-500' : 'text-red-500')}>
              {esp32.helmetOn ? 'ON' : 'OFF'}
            </div>
            <div className="mt-2 flex items-center gap-1">
              {esp32.helmetOn ?
                <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> :
                <AlertTriangle className="h-3.5 w-3.5 text-red-500" />}
              <span className={cn('text-xs', esp32.helmetOn ? 'text-green-600' : 'text-red-600')}>
                {esp32.helmetOn ? 'Protected' : 'Put on helmet!'}
              </span>
            </div>
          </div>

          {/* Temperature */}
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="h-5 w-5 text-orange-500" />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Temp</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {esp32.temperature}°C
            </div>
          </div>

          {/* Speed */}
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <Gauge className="h-5 w-5 text-blue-500" />
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Speed</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {esp32.speed}
            </div>
            <span className="text-xs text-slate-500">km/h</span>
          </div>
        </div>
      )}

      {/* Location Card */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-red-500" />
            <span className="font-semibold text-slate-800">Current Location</span>
          </div>
          <div className="flex items-center gap-1.5">
            {locationStatus === 'active' && (
              <>
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-green-600 font-medium">GPS Active</span>
              </>
            )}
            {locationStatus === 'loading' && (
              <>
                <Navigation className="h-3.5 w-3.5 text-blue-500 animate-spin" />
                <span className="text-xs text-blue-600 font-medium">Acquiring...</span>
              </>
            )}
            {locationStatus === 'denied' && (
              <>
                <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                <span className="text-xs text-red-600 font-medium">Denied</span>
              </>
            )}
            {(locationStatus === 'unavailable' || locationStatus === 'error') && (
              <>
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-xs text-amber-600 font-medium">Unavailable</span>
              </>
            )}
          </div>
        </div>

        {location ? (
          <div className="space-y-2">
            <div className="font-mono text-sm text-slate-600 bg-slate-50 p-2 rounded-lg">
              {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </div>
            <a
              href={`https://maps.google.com/?q=${location.lat},${location.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-500 hover:text-blue-600 underline flex items-center gap-1"
            >
              <Zap className="h-3 w-3" /> Open in Google Maps
            </a>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-slate-500">
              {locationStatus === 'denied'
                ? 'Location permission denied. Please enable it in browser settings.'
                : locationStatus === 'loading'
                  ? 'Acquiring GPS signal...'
                  : 'GPS location unavailable.'}
            </p>
            {(locationStatus === 'denied' || locationStatus === 'error') && (
              <button
                onClick={requestLocation}
                className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-medium hover:bg-blue-100"
              >
                Retry Location
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-3">Quick Actions</h3>
        <div className="space-y-2">
          {/* Call Primary Contact */}
          {callContacts.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">📞 Direct Call</p>
              {callContacts.map((c) => (
                <button
                  key={c.id}
                  onClick={() => makeEmergencyCall(c.phone)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
                      <Phone className="h-4 w-4 text-white" />
                    </div>
                    <div className="text-left">
                      <span className="text-sm font-medium text-green-800">{c.name}</span>
                      <span className="text-xs text-green-600 block">{c.phone}</span>
                    </div>
                  </div>
                  <span className="text-xs text-green-600 font-medium">CALL →</span>
                </button>
              ))}
            </div>
          )}

          {/* Send SMS */}
          {smsContacts.length > 0 && (
            <button
              onClick={() => sendEmergencySMS()}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                <div className="text-left">
                  <span className="text-sm font-medium text-blue-800">Send Emergency SMS</span>
                  <span className="text-xs text-blue-600 block">To {smsContacts.length} contact{smsContacts.length !== 1 ? 's' : ''} with location</span>
                </div>
              </div>
              <span className="text-xs text-blue-600 font-medium">SEND →</span>
            </button>
          )}

          {/* Toggle Helmet (simulation only) */}
          {esp32.connected && esp32.simulationMode && (
            <button
              onClick={() => setEsp32((prev) => ({ ...prev, helmetOn: !prev.helmetOn }))}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <HardHat className="h-5 w-5 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">
                Toggle Helmet ({esp32.helmetOn ? 'currently ON' : 'currently OFF'})
              </span>
              <span className="ml-auto text-[10px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">SIM</span>
            </button>
          )}
        </div>

        {contacts.length === 0 && (
          <div className="text-center py-4">
            <p className="text-sm text-red-500 font-medium">⚠️ No emergency contacts configured!</p>
            <p className="text-xs text-slate-400 mt-1">Go to Contacts tab to add emergency contacts.</p>
          </div>
        )}
      </div>

      {/* How it works note */}
      <div className="rounded-2xl bg-blue-50 p-4 border border-blue-100">
        <h4 className="font-semibold text-blue-800 text-sm mb-2">📱 How Calls & SMS Work</h4>
        <ul className="text-xs text-blue-700 space-y-1.5">
          <li>• <strong>Call buttons</strong> open your phone's dialer via <code className="bg-blue-100 px-1 rounded">tel:</code> protocol</li>
          <li>• <strong>SMS buttons</strong> open your SMS app with pre-filled emergency message via <code className="bg-blue-100 px-1 rounded">sms:</code> protocol</li>
          <li>• <strong>Location</strong> uses browser's GPS — requires HTTPS and permission</li>
          <li>• <strong>ESP32 BLE</strong> requires Chrome on Android with real ESP32 nearby</li>
          <li>• Works best on <strong>mobile devices</strong> or when deployed as APK via Capacitor</li>
        </ul>
      </div>
    </div>
  );
}
