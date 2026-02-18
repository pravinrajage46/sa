import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import type { EmergencyContact, AlertLog, ESP32Data, AppSettings } from '@/types';

type LocationStatus = 'loading' | 'active' | 'denied' | 'unavailable' | 'error';

interface AppContextType {
  contacts: EmergencyContact[];
  setContacts: (c: EmergencyContact[] | ((prev: EmergencyContact[]) => EmergencyContact[])) => void;
  alerts: AlertLog[];
  addAlert: (alert: Omit<AlertLog, 'id' | 'timestamp'>) => void;
  clearAlerts: () => void;
  esp32: ESP32Data;
  setEsp32: (d: ESP32Data | ((prev: ESP32Data) => ESP32Data)) => void;
  settings: AppSettings;
  setSettings: (s: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
  location: { lat: number; lng: number } | null;
  locationStatus: LocationStatus;
  requestLocation: () => void;
  panicActive: boolean;
  triggerPanic: () => void;
  cancelPanic: () => void;
  countdown: number | null;
  connectESP32: () => void;
  disconnectESP32: () => void;
  startSimulation: () => void;
  bleAvailable: boolean;
  sendEmergencySMS: (targetContacts?: EmergencyContact[]) => void;
  makeEmergencyCall: (phone: string) => void;
}

const defaultSettings: AppSettings = {
  autoCallEnabled: true,
  autoSMSEnabled: true,
  countdownSeconds: 10,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  accidentSensitivity: 'medium',
  locationSharingEnabled: true,
};

const defaultESP32: ESP32Data = {
  connected: false,
  connecting: false,
  helmetOn: false,
  batteryPercentage: 0,
  impactDetected: false,
  signalStrength: 0,
  lastUpdate: 0,
  temperature: 0,
  speed: 0,
  deviceName: null,
  simulationMode: false,
};

const defaultContacts: EmergencyContact[] = [
  {
    id: '1',
    name: 'Emergency Services',
    phone: '911',
    relationship: 'Emergency',
    isPrimary: true,
    notifyBySMS: false,
    notifyByCall: true,
  },
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [contacts, setContacts] = useLocalStorage<EmergencyContact[]>('saferide-contacts', defaultContacts);
  const [alerts, setAlerts] = useLocalStorage<AlertLog[]>('saferide-alerts', []);
  const [settings, setSettings] = useLocalStorage<AppSettings>('saferide-settings', defaultSettings);
  const [esp32, setEsp32] = useState<ESP32Data>(defaultESP32);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('loading');
  const [panicActive, setPanicActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Refs for stable callbacks
  const locationRef = useRef(location);
  const contactsRef = useRef(contacts);
  const settingsRef = useRef(settings);
  const lowBatteryAlerted = useRef(false);
  const bleDeviceRef = useRef<unknown>(null);

  useEffect(() => { locationRef.current = location; }, [location]);
  useEffect(() => { contactsRef.current = contacts; }, [contacts]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  const bleAvailable = typeof navigator !== 'undefined' && 'bluetooth' in navigator;

  // ─── STABLE ADD ALERT ────────────────────────────────────────
  const addAlert = useCallback(
    (alert: Omit<AlertLog, 'id' | 'timestamp'>) => {
      const newAlert: AlertLog = {
        ...alert,
        id: crypto.randomUUID?.() || Math.random().toString(36).slice(2),
        timestamp: Date.now(),
        location: alert.location || locationRef.current || undefined,
      };
      setAlerts((prev) => [newAlert, ...prev].slice(0, 50));
    },
    [setAlerts]
  );

  // ─── GEOLOCATION ─────────────────────────────────────────────
  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocationStatus('unavailable');
      addAlert({
        type: 'system',
        message: 'Geolocation is not supported by this browser/device.',
        contactsNotified: [],
        status: 'failed',
      });
      return;
    }

    setLocationStatus('loading');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationStatus('active');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationStatus('denied');
          addAlert({
            type: 'system',
            message: 'Location permission denied. Please enable location access in your browser/device settings.',
            contactsNotified: [],
            status: 'failed',
          });
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocationStatus('unavailable');
        } else {
          setLocationStatus('error');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  }, [addAlert]);

  // Start watching location on mount
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationStatus('unavailable');
      return;
    }

    setLocationStatus('loading');

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationStatus('active');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationStatus('denied');
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocationStatus('unavailable');
        } else {
          setLocationStatus('error');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // ─── ESP32 SIMULATION DATA UPDATES ───────────────────────────
  useEffect(() => {
    if (!esp32.connected || !esp32.simulationMode) return;
    const interval = setInterval(() => {
      setEsp32((prev) => ({
        ...prev,
        batteryPercentage: Math.max(0, prev.batteryPercentage - (Math.random() > 0.8 ? 1 : 0)),
        signalStrength: Math.min(100, Math.max(40, prev.signalStrength + (Math.random() - 0.5) * 10)),
        temperature: Math.round((25 + (Math.random() - 0.5) * 4) * 10) / 10,
        speed: Math.round(Math.max(0, prev.speed + (Math.random() - 0.5) * 8) * 10) / 10,
        lastUpdate: Date.now(),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, [esp32.connected, esp32.simulationMode]);

  // ─── LOW BATTERY ALERT ───────────────────────────────────────
  useEffect(() => {
    if (esp32.connected && esp32.batteryPercentage > 0 && esp32.batteryPercentage <= 15 && !lowBatteryAlerted.current) {
      lowBatteryAlerted.current = true;
      addAlert({
        type: 'low_battery',
        message: `Low battery warning: ${esp32.batteryPercentage}%`,
        contactsNotified: [],
        status: 'sent',
      });
    }
    if (esp32.batteryPercentage > 15) {
      lowBatteryAlerted.current = false;
    }
  }, [esp32.batteryPercentage, esp32.connected, addAlert]);

  // ─── SEND SMS (uses sms: URI scheme) ─────────────────────────
  const sendEmergencySMS = useCallback((targetContacts?: EmergencyContact[]) => {
    const allContacts = targetContacts || contactsRef.current;
    const smsContacts = allContacts.filter((c) => c.notifyBySMS);

    if (smsContacts.length === 0) {
      addAlert({
        type: 'system',
        message: 'No contacts configured for SMS alerts.',
        contactsNotified: [],
        status: 'failed',
      });
      return;
    }

    const loc = locationRef.current;
    const phones = smsContacts.map((c) => c.phone).join(',');
    const locationText = loc
      ? `Location: https://maps.google.com/?q=${loc.lat},${loc.lng} (${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)})`
      : 'Location: Unable to determine GPS position';

    const message =
      `🚨 EMERGENCY ALERT from SafeRide!\n` +
      `An accident/emergency has been detected.\n` +
      `${locationText}\n` +
      `Time: ${new Date().toLocaleString()}\n` +
      `Please call emergency services if needed.`;

    const smsUrl = `sms:${phones}?body=${encodeURIComponent(message)}`;

    // Open the device's SMS app with pre-filled message
    const link = document.createElement('a');
    link.href = smsUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addAlert({
      type: 'panic',
      message: `📱 SMS app opened for: ${smsContacts.map((c) => c.name).join(', ')}. Message pre-filled with emergency info and location.`,
      contactsNotified: smsContacts.map((c) => c.name),
      status: 'sent',
      location: loc || undefined,
    });
  }, [addAlert]);

  // ─── MAKE CALL (uses tel: URI scheme) ────────────────────────
  const makeEmergencyCall = useCallback((phone: string) => {
    const telUrl = `tel:${phone}`;

    // Open the device's phone dialer
    const link = document.createElement('a');
    link.href = telUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const contact = contactsRef.current.find((c) => c.phone === phone);
    addAlert({
      type: 'panic',
      message: `📞 Calling ${contact?.name || phone} (${phone})...`,
      contactsNotified: [contact?.name || phone],
      status: 'sent',
    });
  }, [addAlert]);

  // ─── ESP32 BLE CONNECTION ────────────────────────────────────
  const connectESP32 = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nav = navigator as any;

    if (!nav.bluetooth) {
      addAlert({
        type: 'system',
        message: '❌ Web Bluetooth is NOT available in this browser. Requirements:\n• Use Chrome (v56+) on Android\n• Use Chrome or Edge on desktop\n• Enable "Experimental Web Platform features" flag\n• Safari and Firefox do NOT support Web Bluetooth\n\nUse "Simulation Mode" for testing instead.',
        contactsNotified: [],
        status: 'failed',
      });
      return;
    }

    setEsp32((prev) => ({ ...prev, connecting: true }));

    try {
      addAlert({
        type: 'system',
        message: '🔍 Scanning for BLE devices... Select your ESP32 from the browser popup.',
        contactsNotified: [],
        status: 'pending',
      });

      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service'],
      });

      const deviceName = device.name || device.id || 'Unknown BLE Device';
      bleDeviceRef.current = device;

      addAlert({
        type: 'system',
        message: `📡 Found "${deviceName}". Establishing GATT connection...`,
        contactsNotified: [],
        status: 'pending',
      });

      const server = await device.gatt?.connect();

      let batteryLevel = 100;
      if (server) {
        try {
          const batteryService = await server.getPrimaryService('battery_service');
          const batteryChar = await batteryService.getCharacteristic('battery_level');
          const value = await batteryChar.readValue();
          batteryLevel = value.getUint8(0);
        } catch {
          // Battery service not available on this device
        }
      }

      setEsp32({
        connected: true,
        connecting: false,
        helmetOn: false,
        batteryPercentage: batteryLevel,
        impactDetected: false,
        signalStrength: 80,
        lastUpdate: Date.now(),
        temperature: 0,
        speed: 0,
        deviceName,
        simulationMode: false,
      });

      // Listen for disconnection
      device.addEventListener('gattserverdisconnected', () => {
        setEsp32({ ...defaultESP32 });
        bleDeviceRef.current = null;
        addAlert({
          type: 'system',
          message: `⚠️ "${deviceName}" disconnected.`,
          contactsNotified: [],
          status: 'sent',
        });
      });

      addAlert({
        type: 'system',
        message: `✅ Connected to "${deviceName}" via Bluetooth Low Energy.`,
        contactsNotified: [],
        status: 'sent',
      });
    } catch (err: unknown) {
      setEsp32((prev) => ({ ...prev, connecting: false }));
      const message = err instanceof Error ? err.message : 'Unknown error';

      if (message.includes('cancel') || message.includes('Cancel')) {
        addAlert({
          type: 'system',
          message: 'BLE scan cancelled by user.',
          contactsNotified: [],
          status: 'failed',
        });
      } else {
        addAlert({
          type: 'system',
          message: `❌ BLE connection failed: ${message}`,
          contactsNotified: [],
          status: 'failed',
        });
      }
    }
  }, [addAlert]);

  // ─── DISCONNECT ESP32 ────────────────────────────────────────
  const disconnectESP32 = useCallback(() => {
    const deviceName = esp32.deviceName || 'ESP32';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const device = bleDeviceRef.current as any;
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
    }
    bleDeviceRef.current = null;
    setEsp32({ ...defaultESP32 });
    addAlert({
      type: 'system',
      message: `${deviceName} disconnected.`,
      contactsNotified: [],
      status: 'sent',
    });
  }, [addAlert, esp32.deviceName]);

  // ─── START SIMULATION MODE ───────────────────────────────────
  const startSimulation = useCallback(() => {
    setEsp32({
      connected: true,
      connecting: false,
      helmetOn: true,
      batteryPercentage: 87,
      impactDetected: false,
      signalStrength: 78,
      lastUpdate: Date.now(),
      temperature: 25.3,
      speed: 0,
      deviceName: 'ESP32_Simulator',
      simulationMode: true,
    });
    addAlert({
      type: 'system',
      message: '⚠️ ESP32 SIMULATION mode started. All sensor data is simulated for testing purposes. This is NOT a real device connection.',
      contactsNotified: [],
      status: 'sent',
    });
  }, [addAlert]);

  // ─── PANIC TRIGGER ───────────────────────────────────────────
  const triggerPanic = useCallback(() => {
    setCountdown(settingsRef.current.countdownSeconds);
  }, []);

  const cancelPanic = useCallback(() => {
    setCountdown(null);
    setPanicActive(false);
  }, []);

  // ─── COUNTDOWN LOGIC ────────────────────────────────────────
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setPanicActive(true);
      setCountdown(null);

      const currentContacts = contactsRef.current;
      const currentSettings = settingsRef.current;
      const loc = locationRef.current;
      const notifiedNames = currentContacts
        .filter((c) => c.notifyBySMS || c.notifyByCall)
        .map((c) => c.name);

      addAlert({
        type: 'panic',
        message: `🚨 EMERGENCY ACTIVATED! Location: ${loc ? `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : 'Unknown'}. Contacts to notify: ${notifiedNames.join(', ') || 'None configured'}`,
        contactsNotified: notifiedNames,
        status: 'sent',
        location: loc || undefined,
      });

      // Auto-send SMS if enabled
      if (currentSettings.autoSMSEnabled) {
        const smsContacts = currentContacts.filter((c) => c.notifyBySMS);
        if (smsContacts.length > 0) {
          const phones = smsContacts.map((c) => c.phone).join(',');
          const locationText = loc
            ? `Location: https://maps.google.com/?q=${loc.lat},${loc.lng}`
            : 'Location: Unable to determine';
          const message =
            `🚨 EMERGENCY ALERT from SafeRide!\n` +
            `An emergency has been detected.\n` +
            `${locationText}\n` +
            `Time: ${new Date().toLocaleString()}\n` +
            `Please call emergency services.`;
          const smsUrl = `sms:${phones}?body=${encodeURIComponent(message)}`;
          const link = document.createElement('a');
          link.href = smsUrl;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }

      // Auto-call primary contact if enabled
      if (currentSettings.autoCallEnabled) {
        const primaryContact = currentContacts.find((c) => c.isPrimary && c.notifyByCall);
        if (primaryContact) {
          setTimeout(() => {
            const link = document.createElement('a');
            link.href = `tel:${primaryContact.phone}`;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }, 2000);
        }
      }

      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, addAlert]);

  return (
    <AppContext.Provider
      value={{
        contacts, setContacts, alerts, addAlert, clearAlerts: () => setAlerts([]),
        esp32, setEsp32, settings, setSettings,
        location, locationStatus, requestLocation,
        panicActive, triggerPanic, cancelPanic, countdown,
        connectESP32, disconnectESP32, startSimulation, bleAvailable,
        sendEmergencySMS, makeEmergencyCall,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
