import { useApp } from '@/context/AppContext';
import { AlertTriangle, X, Phone, MessageSquare, MapPin, ShieldAlert, ExternalLink } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useState } from 'react';

export function PanicButton() {
  const {
    triggerPanic, cancelPanic, countdown, panicActive,
    contacts, location, addAlert, settings,
    sendEmergencySMS, makeEmergencyCall,
  } = useApp();
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);

  const handleStart = () => {
    setHolding(true);
    setHoldProgress(0);
    const startTime = Date.now();
    const duration = 1500; // hold for 1.5 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setHoldProgress(progress);

      if (progress >= 1) {
        setHolding(false);
        setHoldProgress(0);
        triggerPanic();
      } else {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  const handleEnd = () => {
    setHolding(false);
    setHoldProgress(0);
  };

  const emergencyContacts = contacts.filter((c) => c.notifyBySMS || c.notifyByCall);
  const smsContacts = contacts.filter((c) => c.notifyBySMS);
  const callContacts = contacts.filter((c) => c.notifyByCall);
  const locationUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';

  // ─── COUNTDOWN SCREEN ────────────────────────────────────────
  if (countdown !== null) {
    const progress = countdown / settings.countdownSeconds;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-8 text-center shadow-2xl">
          <div className="relative mx-auto mb-6 h-32 w-32">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke="#ef4444" strokeWidth="8"
                strokeDasharray={`${progress * 327} 327`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold text-red-500">{countdown}</span>
            </div>
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-2">Emergency Alert Countdown</h2>
          <p className="text-sm text-slate-500 mb-4">
            Alerts will be sent in {countdown} second{countdown !== 1 ? 's' : ''}
          </p>

          {/* What will happen */}
          <div className="space-y-2 mb-6 text-left bg-red-50 rounded-xl p-4">
            <p className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-2">When timer reaches zero:</p>
            {smsContacts.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <MessageSquare className="h-4 w-4 text-blue-600 flex-shrink-0" />
                <span>SMS to: {smsContacts.map((c) => c.name).join(', ')}</span>
              </div>
            )}
            {callContacts.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Phone className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span>Call: {callContacts.filter((c) => c.isPrimary).map((c) => c.name).join(', ') || callContacts[0]?.name}</span>
              </div>
            )}
            {location && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <MapPin className="h-4 w-4 text-red-600 flex-shrink-0" />
                <span>Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</span>
              </div>
            )}
          </div>

          <button
            onClick={cancelPanic}
            className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
          >
            <X className="h-5 w-5" />
            I'm OK — Cancel Alert
          </button>
        </div>
      </div>
    );
  }

  // ─── EMERGENCY ACTIVE SCREEN ─────────────────────────────────
  if (panicActive) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-red-600 p-4 overflow-y-auto">
        <div className="w-full max-w-sm text-center text-white py-8">
          <div className="animate-pulse mb-6">
            <ShieldAlert className="h-20 w-20 mx-auto mb-3" />
            <h1 className="text-3xl font-black mb-1">EMERGENCY ACTIVE</h1>
            <p className="text-red-100">Take action below to alert your contacts</p>
          </div>

          <div className="space-y-3 mb-6">
            {/* SMS Button */}
            {smsContacts.length > 0 && (
              <button
                onClick={() => sendEmergencySMS()}
                className="w-full bg-white text-blue-600 py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-3 shadow-lg hover:bg-blue-50 transition-colors"
              >
                <MessageSquare className="h-6 w-6" />
                Send SOS SMS ({smsContacts.length} contact{smsContacts.length !== 1 ? 's' : ''})
              </button>
            )}

            {/* Individual Call Buttons */}
            {callContacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => makeEmergencyCall(contact.phone)}
                className="w-full bg-white text-green-600 py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-3 shadow-lg hover:bg-green-50 transition-colors"
              >
                <Phone className="h-6 w-6" />
                Call {contact.name} ({contact.phone})
              </button>
            ))}

            {/* Call 911 directly */}
            {!callContacts.find((c) => c.phone === '911') && (
              <button
                onClick={() => makeEmergencyCall('911')}
                className="w-full bg-yellow-400 text-slate-900 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-lg hover:bg-yellow-300 transition-colors"
              >
                <Phone className="h-6 w-6" />
                CALL 911
              </button>
            )}
          </div>

          {/* Location Info */}
          <div className="bg-white/10 rounded-2xl p-4 mb-6 text-left space-y-3">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 flex-shrink-0" />
              <div className="text-sm flex-1">
                {location ? (
                  <>
                    <p>📍 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}</p>
                    <a
                      href={locationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs underline opacity-80 flex items-center gap-1 mt-1"
                    >
                      <ExternalLink className="h-3 w-3" /> Open in Google Maps
                    </a>
                  </>
                ) : (
                  <p className="text-red-200">⚠️ GPS location unavailable</p>
                )}
              </div>
            </div>
          </div>

          {emergencyContacts.length === 0 && (
            <div className="bg-white/10 rounded-2xl p-4 mb-4">
              <p className="text-sm font-medium">⚠️ No emergency contacts configured!</p>
              <p className="text-xs text-red-200 mt-1">Cancel this alert and add contacts in the Contacts tab.</p>
            </div>
          )}

          <button
            onClick={() => {
              cancelPanic();
              addAlert({
                type: 'system',
                message: 'Emergency alert cancelled by user.',
                contactsNotified: [],
                status: 'sent',
              });
            }}
            className="w-full bg-white/20 text-white py-4 rounded-2xl font-bold text-lg hover:bg-white/30 transition-colors border-2 border-white/40"
          >
            Cancel Emergency
          </button>
        </div>
      </div>
    );
  }

  // ─── MAIN PANIC BUTTON SCREEN ────────────────────────────────
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] p-4">
      <div className="text-center mb-8">
        <ShieldAlert className="h-10 w-10 text-red-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 mb-1">Emergency Panic Button</h2>
        <p className="text-sm text-slate-500">Press and hold the button for 1.5 seconds to activate</p>
      </div>

      {/* Panic Button */}
      <div className="relative mb-8">
        {holding && (
          <>
            <div className="absolute inset-[-20px] rounded-full bg-red-200 animate-ping opacity-20" />
            <div className="absolute inset-[-10px] rounded-full bg-red-300 animate-pulse opacity-30" />
          </>
        )}

        <div className="relative h-48 w-48">
          <svg className="absolute inset-0 h-48 w-48 -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#fee2e2" strokeWidth="6" />
            <circle
              cx="100" cy="100" r="90" fill="none"
              stroke="#ef4444" strokeWidth="6"
              strokeDasharray={`${holdProgress * 565.5} 565.5`}
              strokeLinecap="round"
            />
          </svg>

          <button
            onMouseDown={handleStart}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={handleStart}
            onTouchEnd={handleEnd}
            className={cn(
              'absolute inset-3 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all select-none',
              holding
                ? 'bg-red-700 scale-95 shadow-red-300'
                : 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-200 active:scale-95'
            )}
          >
            <AlertTriangle className="h-12 w-12 text-white mb-1" />
            <span className="text-white font-bold text-lg">SOS</span>
            <span className="text-red-200 text-xs">Hold to activate</span>
          </button>
        </div>
      </div>

      {/* Safety Info */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 max-w-sm w-full">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-amber-800 text-sm">Safety Features</h4>
            <ul className="text-xs text-amber-700 mt-1 space-y-0.5">
              <li>• Hold 1.5s to prevent accidental activation</li>
              <li>• {settings.countdownSeconds}s countdown to cancel before alerts sent</li>
              <li>• SMS opens your messaging app with pre-filled message</li>
              <li>• Calls open your phone dialer</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Contacts Summary */}
      <div className="mt-4 text-center text-xs text-slate-500 space-y-1">
        {smsContacts.length > 0 && (
          <p className="flex items-center justify-center gap-1">
            <MessageSquare className="h-3 w-3 text-blue-500" />
            {smsContacts.length} SMS contact{smsContacts.length !== 1 ? 's' : ''}
          </p>
        )}
        {callContacts.length > 0 && (
          <p className="flex items-center justify-center gap-1">
            <Phone className="h-3 w-3 text-green-500" />
            {callContacts.length} call contact{callContacts.length !== 1 ? 's' : ''}
          </p>
        )}
        {emergencyContacts.length === 0 && (
          <p className="text-red-500 font-medium">⚠️ No emergency contacts configured</p>
        )}
      </div>
    </div>
  );
}
