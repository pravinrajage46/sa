import { useApp } from '@/context/AppContext';
import {
  MapPin, Navigation, Share2, ExternalLink, Copy, Check,
  Crosshair, AlertTriangle, RefreshCw, ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';

export function MapView() {
  const { location, locationStatus, requestLocation, esp32 } = useApp();
  const [copied, setCopied] = useState(false);

  const locationUrl = location ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
  const embedUrl = location
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.01}%2C${location.lat - 0.01}%2C${location.lng + 0.01}%2C${location.lat + 0.01}&layer=mapnik&marker=${location.lat}%2C${location.lng}`
    : '';

  const handleCopy = () => {
    if (locationUrl) {
      navigator.clipboard?.writeText(locationUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const handleShare = () => {
    if (navigator.share && location) {
      navigator.share({
        title: 'My Location - SafeRide Emergency',
        text: `Emergency Location: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`,
        url: locationUrl,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="h-6 w-6 text-red-500" />
            Live Location
          </h2>
          <p className="text-sm text-slate-500 mt-1">Real-time GPS tracking</p>
        </div>
        <div className="flex items-center gap-1.5">
          {locationStatus === 'active' && (
            <>
              <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-medium text-green-600">Live</span>
            </>
          )}
          {locationStatus === 'loading' && (
            <>
              <Navigation className="h-3.5 w-3.5 text-blue-500 animate-spin" />
              <span className="text-xs font-medium text-blue-600">Acquiring</span>
            </>
          )}
          {locationStatus === 'denied' && (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
              <span className="text-xs font-medium text-red-600">Denied</span>
            </>
          )}
          {(locationStatus === 'unavailable' || locationStatus === 'error') && (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-xs font-medium text-amber-600">Error</span>
            </>
          )}
        </div>
      </div>

      {/* Location Status Alert */}
      {locationStatus === 'denied' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-800 text-sm">Location Permission Denied</h4>
              <p className="text-xs text-red-600 mt-1">
                GPS is required for emergency location sharing. Please enable location access:
              </p>
              <ul className="text-xs text-red-600 mt-1 list-disc list-inside">
                <li>Click the lock icon in your browser's address bar</li>
                <li>Set "Location" to "Allow"</li>
                <li>Refresh the page</li>
              </ul>
              <button
                onClick={requestLocation}
                className="mt-2 bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Request Permission Again
              </button>
            </div>
          </div>
        </div>
      )}

      {locationStatus === 'loading' && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <Navigation className="h-5 w-5 text-blue-500 animate-spin" />
            <div>
              <h4 className="font-semibold text-blue-800 text-sm">Acquiring GPS Signal</h4>
              <p className="text-xs text-blue-600 mt-1">
                Please wait while we determine your location. This requires HTTPS and location permission.
              </p>
            </div>
          </div>
        </div>
      )}

      {(locationStatus === 'unavailable' || locationStatus === 'error') && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-amber-800 text-sm">Location Unavailable</h4>
              <p className="text-xs text-amber-600 mt-1">
                GPS signal could not be acquired. Possible reasons:
              </p>
              <ul className="text-xs text-amber-600 mt-1 list-disc list-inside">
                <li>Device doesn't have GPS hardware</li>
                <li>Page is not served over HTTPS</li>
                <li>Location services are disabled</li>
              </ul>
              <button
                onClick={requestLocation}
                className="mt-2 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-amber-200 transition-colors flex items-center gap-1"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100">
        {location ? (
          <div className="relative">
            <iframe
              src={embedUrl}
              className="w-full h-72 border-0"
              title="Location Map"
              loading="lazy"
            />
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow-md">
              <div className="flex items-center gap-1.5">
                <Crosshair className="h-3.5 w-3.5 text-blue-500" />
                <span className="text-xs font-medium text-slate-700">GPS Active</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-72 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <div className="text-center">
              {locationStatus === 'loading' ? (
                <>
                  <Navigation className="h-10 w-10 text-blue-400 mx-auto mb-2 animate-spin" />
                  <p className="text-sm text-slate-500">Acquiring GPS signal...</p>
                  <p className="text-xs text-slate-400 mt-1">Please allow location access</p>
                </>
              ) : (
                <>
                  <MapPin className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Location not available</p>
                  <button
                    onClick={requestLocation}
                    className="mt-2 text-xs text-blue-500 hover:text-blue-600 underline"
                  >
                    Enable GPS
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Coordinates Card */}
      {location && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 text-sm">Coordinates</h3>
            <button
              onClick={requestLocation}
              className="text-xs text-blue-500 flex items-center gap-1 hover:text-blue-600"
            >
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-xl p-3">
              <span className="text-xs text-slate-500 block mb-1">Latitude</span>
              <span className="font-mono text-sm font-medium text-slate-800">{location.lat.toFixed(6)}</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3">
              <span className="text-xs text-slate-500 block mb-1">Longitude</span>
              <span className="font-mono text-sm font-medium text-slate-800">{location.lng.toFixed(6)}</span>
            </div>
          </div>
          {esp32.connected && esp32.speed > 0 && (
            <div className="mt-3 bg-blue-50 rounded-xl p-3">
              <span className="text-xs text-blue-500 block mb-1">Current Speed</span>
              <span className="font-mono text-sm font-medium text-blue-800">{esp32.speed} km/h</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {location && (
        <div className="grid grid-cols-3 gap-2">
          <a
            href={locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <ExternalLink className="h-5 w-5 text-blue-500" />
            <span className="text-xs font-medium text-slate-700">Google Maps</span>
          </a>
          <button
            onClick={handleCopy}
            className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            {copied ? <Check className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5 text-slate-500" />}
            <span className="text-xs font-medium text-slate-700">{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-50 transition-colors"
          >
            <Share2 className="h-5 w-5 text-indigo-500" />
            <span className="text-xs font-medium text-slate-700">Share</span>
          </button>
        </div>
      )}

      {/* SMS Preview */}
      {location && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-3 text-sm">Emergency SMS Preview</h3>
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              🚨 <strong>EMERGENCY ALERT</strong> from SafeRide!{'\n'}
              An accident/emergency has been detected.{'\n'}
              Location: {locationUrl}{'\n'}
              ({location.lat.toFixed(6)}, {location.lng.toFixed(6)}){'\n'}
              Time: {new Date().toLocaleString()}{'\n'}
              Please call emergency services if needed.
            </p>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            This message is automatically filled when sending emergency SMS.
          </p>
        </div>
      )}
    </div>
  );
}
