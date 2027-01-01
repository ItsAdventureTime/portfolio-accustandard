'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Toast from '@radix-ui/react-toast';
import { CheckCircle2, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react';

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'error';

export interface NotificationInput {
  id?: string;
  severity: NotificationSeverity;
  title?: string;
  message: string;
}

export interface NotificationItem extends NotificationInput {
  id: string;
  dedupeKey: string;
}

const MAX_QUEUED_NOTIFICATIONS = 20;
const MAX_VISIBLE_NOTIFICATIONS = 4;
const DEFAULT_DURATION = 5000;
/** A little longer than --motion-exit in globals.css. */
const EXIT_MS = 180;
const SEVERITY_DURATION: Record<NotificationSeverity, number> = {
  info: 5000,
  success: 4500,
  warning: 6500,
  error: 8000,
};

const getDedupeKey = ({ id, severity, title, message }: NotificationInput) => (
  id || [severity, title || '', message].join(':')
);

export const useNotificationQueue = () => {
  const sequence = useRef(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const notify = useCallback((input: NotificationInput) => {
    setNotifications((current) => {
      const dedupeKey = getDedupeKey(input);
      if (current.some((notification) => notification.dedupeKey === dedupeKey)) return current;

      sequence.current += 1;
      const notification: NotificationItem = {
        ...input,
        id: input.id || `notification-${Date.now()}-${sequence.current}`,
        dedupeKey,
      };

      return [...current, notification].slice(-MAX_QUEUED_NOTIFICATIONS);
    });
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((current) => current.filter((notification) => notification.id !== id));
  }, []);

  return { notifications, notify, dismiss };
};

const severityMeta: Record<NotificationSeverity, {
  label: string;
  icon: LucideIcon;
}> = {
  info: { label: 'Information', icon: Info },
  success: { label: 'Success', icon: CheckCircle2 },
  warning: { label: 'Warning', icon: TriangleAlert },
  error: { label: 'Error', icon: TriangleAlert },
};

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}

/** Plays the exit animation before the message leaves the list. */
function NotificationToast({ notification, onDismiss }: { notification: NotificationItem; onDismiss: (id: string) => void }) {
  const [isOpen, setIsOpen] = useState(true);
  const meta = severityMeta[notification.severity];
  const Icon = meta.icon;

  useEffect(() => {
    if (isOpen) return undefined;
    const timer = window.setTimeout(() => onDismiss(notification.id), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, notification.id, onDismiss]);

  return (
    <Toast.Root
      open={isOpen}
      type={notification.severity === 'info' ? 'background' : 'foreground'}
      duration={SEVERITY_DURATION[notification.severity]}
      onOpenChange={setIsOpen}
      className="notification-toast"
      data-severity={notification.severity}
    >
      <Icon className="notification-toast-icon h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 py-2">
        <span className="sr-only">{meta.label}: </span>
        {notification.title && <Toast.Title className="notification-toast-title">{notification.title}</Toast.Title>}
        <Toast.Description>{notification.message}</Toast.Description>
      </div>
      <Toast.Close asChild>
        <button type="button" className="notification-toast-close" aria-label="Dismiss message">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </Toast.Close>
    </Toast.Root>
  );
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, onDismiss }) => {
  const visibleNotifications = notifications.slice(0, MAX_VISIBLE_NOTIFICATIONS);

  return (
    <Toast.Provider duration={DEFAULT_DURATION} label="Message" swipeDirection="right">
      {visibleNotifications.map((notification) => (
        <NotificationToast key={notification.id} notification={notification} onDismiss={onDismiss} />
      ))}
      <Toast.Viewport className="notification-viewport" label="Messages" />
    </Toast.Provider>
  );
};
