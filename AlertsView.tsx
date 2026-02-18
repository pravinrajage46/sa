import { useApp } from '@/context/AppContext';
import {
  Bell, AlertTriangle, Info, Battery, HardHat, Trash2, ShieldAlert,
  MapPin, Clock, CheckCircle2, XCircle, Loader2,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function AlertsView() {
  const { alerts, clearAlerts } = useApp();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'accident': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'panic': return <ShieldAlert className="h-5 w-5 text-red-500" />;
      case 'low_battery': return <Battery className="h-5 w-5 text-yellow-500" />;
      case 'helmet_off': return <HardHat className="h-5 w-5 text-orange-500" />;
      case 'system': return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Bell className="h-5 w-5 text-slate-500" />;
    }
  };

  const getAlertBg = (type: string) => {
    switch (type) {
      case 'accident':
      case 'panic': return 'border-l-red-500 bg-red-50/50';
      case 'low_battery': return 'border-l-yellow-500 bg-yellow-50/50';
      case 'helmet_off': return 'border-l-orange-500 bg-orange-50/50';
      case 'system': return 'border-l-blue-500 bg-blue-50/50';
      default: return 'border-l-slate-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />;
      case 'failed': return <XCircle className="h-3.5 w-3.5 text-red-500" />;
      case 'pending': return <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />;
      default: return null;
    }
  };

  const formatTime = (ts: number) => {
    const date = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-6 w-6 text-indigo-500" />
            Alert History
          </h2>
          <p className="text-sm text-slate-500 mt-1">{alerts.length} alert{alerts.length !== 1 ? 's' : ''} recorded</p>
        </div>
        {alerts.length > 0 && (
          <button
            onClick={clearAlerts}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Emergencies', count: alerts.filter((a) => a.type === 'panic' || a.type === 'accident').length, color: 'text-red-500' },
          { label: 'Warnings', count: alerts.filter((a) => a.type === 'low_battery' || a.type === 'helmet_off').length, color: 'text-yellow-500' },
          { label: 'System', count: alerts.filter((a) => a.type === 'system').length, color: 'text-blue-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-3 text-center shadow-sm border border-slate-100">
            <div className={cn('text-2xl font-bold', stat.color)}>{stat.count}</div>
            <div className="text-xs text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Alerts List */}
      <div className="space-y-2">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={cn(
              'bg-white rounded-2xl p-4 shadow-sm border border-slate-100 border-l-4 transition-all',
              getAlertBg(alert.type)
            )}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex-shrink-0">{getAlertIcon(alert.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {alert.type.replace('_', ' ')}
                  </span>
                  {getStatusIcon(alert.status)}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{alert.message}</p>

                {alert.contactsNotified.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {alert.contactsNotified.map((name) => (
                      <span key={name} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
                        {name}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTime(alert.timestamp)}
                  </span>
                  {alert.location && (
                    <a
                      href={`https://maps.google.com/?q=${alert.location.lat},${alert.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-blue-500 hover:text-blue-600"
                    >
                      <MapPin className="h-3 w-3" />
                      View Location
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {alerts.length === 0 && (
        <div className="text-center py-16">
          <Bell className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <h3 className="font-medium text-slate-400">No alerts yet</h3>
          <p className="text-sm text-slate-300 mt-1">Alerts will appear here when triggered</p>
        </div>
      )}
    </div>
  );
}
