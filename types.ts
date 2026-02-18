export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  notifyBySMS: boolean;
  notifyByCall: boolean;
}

export interface AlertLog {
  id: string;
  type: 'accident' | 'panic' | 'low_battery' | 'helmet_off' | 'system';
  message: string;
  timestamp: number;
  location?: { lat: number; lng: number };
  contactsNotified: string[];
  status: 'sent' | 'failed' | 'pending';
}

export interface ESP32Data {
  connected: boolean;
  connecting: boolean;
  helmetOn: boolean;
  batteryPercentage: number;
  impactDetected: boolean;
  signalStrength: number;
  lastUpdate: number;
  temperature: number;
  speed: number;
  deviceName: string | null;
  simulationMode: boolean;
}

export interface AppSettings {
  autoCallEnabled: boolean;
  autoSMSEnabled: boolean;
  countdownSeconds: number;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  accidentSensitivity: 'low' | 'medium' | 'high';
  locationSharingEnabled: boolean;
}

export type TabType = 'dashboard' | 'contacts' | 'map' | 'alerts' | 'settings';
