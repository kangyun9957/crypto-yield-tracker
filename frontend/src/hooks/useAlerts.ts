import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import { alertApi, AlertConfig, TriggeredAlert } from '../services/api';

// 알림 설정 목록
export function useAlerts() {
  return useQuery({
    queryKey: ['alerts'],
    queryFn: alertApi.getAlerts,
    staleTime: 30 * 1000,
  });
}

// 트리거된 알림 목록
export function useTriggeredAlerts(limit = 50) {
  return useQuery({
    queryKey: ['alerts', 'triggered', limit],
    queryFn: () => alertApi.getTriggered(limit),
    staleTime: 10 * 1000,
    refetchInterval: 30 * 1000, // 30초마다 자동 갱신
  });
}

// 읽지 않은 알림 개수
export function useUnreadCount() {
  return useQuery({
    queryKey: ['alerts', 'unread'],
    queryFn: alertApi.getUnreadCount,
    staleTime: 10 * 1000,
    refetchInterval: 30 * 1000,
  });
}

// 알림 생성
export function useCreateAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: alertApi.createAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

// 템플릿으로 알림 생성
export function useCreateAlertFromTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ template, params }: { template: string; params: Record<string, any> }) =>
      alertApi.createFromTemplate(template, params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

// 알림 수정
export function useUpdateAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AlertConfig> }) =>
      alertApi.updateAlert(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

// 알림 삭제
export function useDeleteAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: alertApi.deleteAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

// 알림 토글
export function useToggleAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: alertApi.toggleAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

// 알림 읽음 처리
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: alertApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts', 'triggered'] });
      queryClient.invalidateQueries({ queryKey: ['alerts', 'unread'] });
    },
  });
}

// 모든 알림 읽음 처리
export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: alertApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts', 'triggered'] });
      queryClient.invalidateQueries({ queryKey: ['alerts', 'unread'] });
    },
  });
}

// SSE 실시간 알림 스트림
export function useAlertStream(onAlert?: (alert: TriggeredAlert) => void) {
  const [connected, setConnected] = useState(false);
  const [lastAlert, setLastAlert] = useState<TriggeredAlert | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const eventSource = new EventSource(alertApi.getStreamUrl());

    eventSource.onopen = () => {
      setConnected(true);
      console.log('Alert stream connected');
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'alert') {
          const alert = data.data as TriggeredAlert;
          setLastAlert(alert);
          onAlert?.(alert);

          // 캐시 업데이트
          queryClient.invalidateQueries({ queryKey: ['alerts', 'triggered'] });
          queryClient.invalidateQueries({ queryKey: ['alerts', 'unread'] });

          // 브라우저 알림 표시
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(alert.alertName, {
              body: alert.message,
              icon: '/favicon.ico',
            });
          }
        }
      } catch (error) {
        console.error('Failed to parse alert event:', error);
      }
    };

    eventSource.onerror = () => {
      setConnected(false);
      console.log('Alert stream disconnected');
    };

    return () => {
      eventSource.close();
    };
  }, [queryClient, onAlert]);

  return { connected, lastAlert };
}

// 브라우저 알림 권한 요청
export function useNotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );

  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    }
    return 'denied';
  }, []);

  return { permission, requestPermission };
}
