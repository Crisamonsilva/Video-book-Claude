'use client';

import React, { useEffect } from 'react';
import { useNotificationStore, type Notification } from '@/stores/notification';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  X,
  Bell,
  BellOff 
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const iconMap = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: 'bg-green-500/10 border-green-500/30 text-green-400',
  error: 'bg-red-500/10 border-red-500/30 text-red-400',
  warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
  info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
};

function NotificationItem({ notification }: { notification: Notification }) {
  const { removeNotification } = useNotificationStore();
  const Icon = iconMap[notification.type];

  useEffect(() => {
    if (!notification.persistent && notification.duration > 0) {
      const timer = setTimeout(() => {
        removeNotification(notification.id);
      }, notification.duration);

      return () => clearTimeout(timer);
    }
  }, [notification, removeNotification]);

  return (
    <div className={`
      relative p-4 rounded-lg border backdrop-blur-sm 
      ${colorMap[notification.type]}
      animate-in slide-in-from-right duration-300
      shadow-lg
    `}>
      <div className="flex items-start space-x-3">
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        
        <div className="flex-1 min-w-0">
          <div className="text-white font-medium text-sm">
            {notification.title}
          </div>
          {notification.message && (
            <div className="text-gray-300 text-sm mt-1">
              {notification.message}
            </div>
          )}
          {notification.action && (
            <Button
              size="sm"
              variant="ghost"
              onClick={notification.action.onClick}
              className="mt-2 h-7 px-2 text-xs hover:bg-white/10"
            >
              {notification.action.label}
            </Button>
          )}
        </div>
        
        <Button
          variant="ghost"
          onClick={() => removeNotification(notification.id)}
          className="text-gray-400 hover:text-white h-6 w-6 p-0 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      
      {/* Progress bar for timed notifications */}
      {!notification.persistent && notification.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 rounded-b-lg overflow-hidden">
          <div 
            className="h-full bg-current animate-pulse"
            style={{
              animation: `shrink ${notification.duration}ms linear forwards`
            }}
          />
        </div>
      )}
    </div>
  );
}

export function NotificationCenter() {
  const { notifications, clearAll } = useNotificationStore();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full">
      {/* Header */}
      {notifications.length > 1 && (
        <div className="flex items-center justify-between bg-gray-800/90 backdrop-blur-sm border border-gray-700 rounded-lg p-3">
          <div className="flex items-center space-x-2 text-gray-300">
            <Bell className="w-4 h-4" />
            <span className="text-sm font-medium">
              {notifications.length} notificações
            </span>
          </div>
          <Button
            variant="ghost"
            onClick={clearAll}
            className="text-gray-400 hover:text-white h-6 px-2 text-xs"
          >
            Limpar todas
          </Button>
        </div>
      )}

      {/* Notifications */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {notifications.map((notification) => (
          <NotificationItem 
            key={notification.id} 
            notification={notification} 
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}

// Hook for easy notification usage
export function useNotifications() {
  const store = useNotificationStore();
  
  return {
    notify: store.addNotification,
    success: store.success,
    error: store.error,
    warning: store.warning,
    info: store.info,
    remove: store.removeNotification,
    clearAll: store.clearAll,
  };
}