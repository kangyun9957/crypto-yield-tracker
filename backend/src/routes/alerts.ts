import { Router, Request, Response } from 'express';
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  toggleAlert,
  getTriggeredAlerts,
  markAlertAsRead,
  markAllAsRead,
  getUnreadCount,
  alertTemplates,
  onAlert,
  AlertConfig,
} from '../services/alert-service';

const router = Router();

// 사용자 ID 추출 (간단히 헤더 또는 쿼리에서)
function getUserId(req: Request): string {
  return (req.headers['x-user-id'] as string) || req.query.userId as string || 'default_user';
}

// ============ 알림 설정 API ============

// 알림 목록 조회
router.get('/', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const alerts = getAlerts(userId);
    res.json(alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// 알림 생성
router.post('/', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { type, name, target, condition, cooldown = 60 } = req.body;

    if (!type || !name || !target || !condition) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const alert = createAlert({
      userId,
      type,
      name,
      target,
      condition,
      enabled: true,
      cooldown,
    });

    res.status(201).json(alert);
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// 템플릿으로 알림 생성
router.post('/template', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { template, params } = req.body;

    let alertConfig: Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> | null = null;

    switch (template) {
      case 'priceAbove':
        alertConfig = alertTemplates.priceAbove(params.target, params.price);
        break;
      case 'priceBelow':
        alertConfig = alertTemplates.priceBelow(params.target, params.price);
        break;
      case 'priceChange':
        alertConfig = alertTemplates.priceChange(params.target, params.percent, params.direction);
        break;
      case 'gasBelow':
        alertConfig = alertTemplates.gasBelow(params.chain, params.gwei);
        break;
      case 'apyAbove':
        alertConfig = alertTemplates.apyAbove(params.pool, params.apy);
        break;
      case 'whaleAlert':
        alertConfig = alertTemplates.whaleAlert(params.token, params.minUsd);
        break;
      default:
        return res.status(400).json({ error: 'Unknown template' });
    }

    const alert = createAlert({ ...alertConfig, userId });
    res.status(201).json(alert);
  } catch (error) {
    console.error('Error creating alert from template:', error);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// 알림 수정
router.put('/:id', (req: Request, res: Response) => {
  try {
    const alert = updateAlert(req.params.id, req.body);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json(alert);
  } catch (error) {
    console.error('Error updating alert:', error);
    res.status(500).json({ error: 'Failed to update alert' });
  }
});

// 알림 삭제
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = deleteAlert(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting alert:', error);
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

// 알림 토글 (활성화/비활성화)
router.post('/:id/toggle', (req: Request, res: Response) => {
  try {
    const alert = toggleAlert(req.params.id);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json(alert);
  } catch (error) {
    console.error('Error toggling alert:', error);
    res.status(500).json({ error: 'Failed to toggle alert' });
  }
});

// ============ 트리거된 알림 API ============

// 트리거된 알림 목록
router.get('/triggered', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const limit = parseInt(req.query.limit as string) || 50;
    const triggered = getTriggeredAlerts(userId, limit);
    res.json(triggered);
  } catch (error) {
    console.error('Error fetching triggered alerts:', error);
    res.status(500).json({ error: 'Failed to fetch triggered alerts' });
  }
});

// 읽지 않은 알림 개수
router.get('/unread-count', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const count = getUnreadCount(userId);
    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

// 알림 읽음 처리
router.post('/triggered/:id/read', (req: Request, res: Response) => {
  try {
    const success = markAlertAsRead(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Triggered alert not found' });
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Error marking alert as read:', error);
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

// 모든 알림 읽음 처리
router.post('/triggered/read-all', (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const count = markAllAsRead(userId);
    res.json({ success: true, count });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ error: 'Failed to mark all as read' });
  }
});

// ============ SSE 실시간 알림 ============

router.get('/stream', (req: Request, res: Response) => {
  const userId = getUserId(req);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // 초기 연결 메시지
  res.write(`data: ${JSON.stringify({ type: 'connected', userId })}\n\n`);

  // 알림 이벤트 리스너
  const unsubscribe = onAlert((alert) => {
    // 해당 사용자의 알림인지 확인
    const userAlerts = getAlerts(userId);
    if (userAlerts.some(a => a.id === alert.alertId)) {
      res.write(`data: ${JSON.stringify({ type: 'alert', data: alert })}\n\n`);
    }
  });

  // 연결 유지를 위한 핑
  const pingInterval = setInterval(() => {
    res.write(`: ping\n\n`);
  }, 30000);

  // 연결 종료 시 정리
  req.on('close', () => {
    clearInterval(pingInterval);
    unsubscribe();
  });
});

export default router;
