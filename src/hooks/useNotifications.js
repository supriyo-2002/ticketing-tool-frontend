import { useCallback, useEffect, useState } from "react";

import {
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../services/notificationService";
import { workspaceStore } from "../services/workspaceStore";

export default function useNotifications() {
  const initialSnap = workspaceStore.getSnapshot("notifications");

  const [notifications, setNotifications] = useState(
    () => initialSnap?.data?.notifications || []
  );
  const [unreadCount, setUnreadCount] = useState(
    () => initialSnap?.data?.unreadCount || 0
  );

  const [loading, setLoading] = useState(() => !initialSnap);
  const [error, setError] = useState("");

  // Fetch notifications and unread count
  const fetchNotifications = useCallback(
    async ({ force = false, silent = false } = {}) => {
      try {
        await Promise.resolve();
        setError("");
        if (!silent) setLoading(true);

        const result = await workspaceStore.loadNotifications({ force });

        setNotifications(result?.notifications || []);
        setUnreadCount(result?.unreadCount || 0);
      } catch (err) {
        console.error("Fetch Notifications Error:", err);
        setError(err.message || "Unable to load notifications.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Initial API call (instant if cached, background refresh if stale)
  useEffect(() => {
    const snap = workspaceStore.getSnapshot("notifications");
    if (!snap || snap.isStale) {
      const id = setTimeout(() => {
        void fetchNotifications({ silent: true });
      }, 0);
      return () => clearTimeout(id);
    }
  }, [fetchNotifications]);

  // Mark one notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);

      setNotifications((previous) => {
        const nextList = previous.map((notification) =>
          notification.notification_id === notificationId
            ? { ...notification, is_read: true }
            : notification
        );
        workspaceStore.updateNotificationsCache((cached) => ({
          ...cached,
          notifications: nextList,
          unreadCount: Math.max(0, (cached?.unreadCount ?? 0) - 1),
        }));
        return nextList;
      });

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark As Read Error:", err);
      throw err;
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();

      setNotifications((previous) => {
        const nextList = previous.map((notification) => ({
          ...notification,
          is_read: true,
        }));
        workspaceStore.updateNotificationsCache((cached) => ({
          ...cached,
          notifications: nextList,
          unreadCount: 0,
        }));
        return nextList;
      });

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark All As Read Error:", err);
      throw err;
    }
  };

  // Delete notification
  const handleDeleteNotification = async (notificationId) => {
    try {
      await deleteNotification(notificationId);

      const deletedNotification = notifications.find(
        (notification) =>
          notification.notification_id === notificationId
      );

      setNotifications((previous) => {
        const nextList = previous.filter(
          (notification) =>
            notification.notification_id !== notificationId
        );
        workspaceStore.updateNotificationsCache((cached) => ({
          ...cached,
          notifications: nextList,
          unreadCount:
            deletedNotification && !deletedNotification.is_read
              ? Math.max(0, (cached?.unreadCount ?? 0) - 1)
              : cached?.unreadCount ?? 0,
        }));
        return nextList;
      });

      if (deletedNotification && !deletedNotification.is_read) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      console.error("Delete Notification Error:", err);
      throw err;
    }
  };

  const refreshNotifications = useCallback(
    () => fetchNotifications({ force: true }),
    [fetchNotifications]
  );

  return {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications: refreshNotifications,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
  };
}
