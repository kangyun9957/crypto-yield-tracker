import NodeCache from 'node-cache';
import { EventEmitter } from 'events';

const cache = new NodeCache({ stdTTL: 0 }); // 알림 영구 저장 (메모리)
const alertEmitter = new EventEmitter();

// 알림 타입
export type AlertType = 'PRICE' | 'VOLUME' | 'WHALE' | 'GAS' | 'AIRDROP' | 'DEFI_APY';

// 조건 연산자
export type AlertOperator = 'GT' | 'LT' | 'EQ' | 'CHANGE_PCT_UP' | 'CHANGE_PCT_DOWN';

// 알림 설정 인터페이스
export interface AlertConfig {
  id: string;
  userId: string; // 간단히 세션/브라우저 ID 사용
  type: AlertType;
  name: string;
  target: string; // 코인 ID, 풀 ID, 체인 이름 등
  condition: {
    operator: AlertOperator;
    value: number;
    timeframe?: string; // 1h, 24h, 7d 등
  };
  enabled: boolean;
  cooldown: number; // 재알림 방지 시간 (분)
  lastTriggered?: number;
  createdAt: number;
}

// 트리거된 알림
export interface TriggeredAlert {
  id: string;
  alertId: string;
  alertName: string;
  type: AlertType;
  target: string;
  message: string;
  currentValue: number;
  targetValue: number;
  triggeredAt: number;
  read: boolean;
}

// 알림 저장소 (메모리 기반 - 실제로는 DB 사용)
const ALERTS_KEY = 'user_alerts';
const TRIGGERED_KEY = 'triggered_alerts';

// 알림 설정 조회
export function getAlerts(userId: string): AlertConfig[] {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  return allAlerts.filter(a => a.userId === userId);
}

// 모든 활성 알림 조회 (체크용)
export function getAllActiveAlerts(): AlertConfig[] {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  return allAlerts.filter(a => a.enabled);
}

// 알림 생성
export function createAlert(alert: Omit<AlertConfig, 'id' | 'createdAt'>): AlertConfig {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];

  const newAlert: AlertConfig = {
    ...alert,
    id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: Date.now(),
  };

  allAlerts.push(newAlert);
  cache.set(ALERTS_KEY, allAlerts);

  return newAlert;
}

// 알림 수정
export function updateAlert(alertId: string, updates: Partial<AlertConfig>): AlertConfig | null {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  const index = allAlerts.findIndex(a => a.id === alertId);

  if (index === -1) return null;

  allAlerts[index] = { ...allAlerts[index], ...updates };
  cache.set(ALERTS_KEY, allAlerts);

  return allAlerts[index];
}

// 알림 삭제
export function deleteAlert(alertId: string): boolean {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  const filtered = allAlerts.filter(a => a.id !== alertId);

  if (filtered.length === allAlerts.length) return false;

  cache.set(ALERTS_KEY, filtered);
  return true;
}

// 알림 토글
export function toggleAlert(alertId: string): AlertConfig | null {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  const alert = allAlerts.find(a => a.id === alertId);

  if (!alert) return null;

  alert.enabled = !alert.enabled;
  cache.set(ALERTS_KEY, allAlerts);

  return alert;
}

// 트리거된 알림 저장
export function saveTriggeredAlert(triggered: Omit<TriggeredAlert, 'id'>): TriggeredAlert {
  const allTriggered = cache.get<TriggeredAlert[]>(TRIGGERED_KEY) || [];

  const newTriggered: TriggeredAlert = {
    ...triggered,
    id: `trig_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  };

  // 최대 100개만 유지
  allTriggered.unshift(newTriggered);
  if (allTriggered.length > 100) {
    allTriggered.pop();
  }

  cache.set(TRIGGERED_KEY, allTriggered);

  // 이벤트 발생 (SSE/WebSocket용)
  alertEmitter.emit('alert', newTriggered);

  return newTriggered;
}

// 트리거된 알림 조회
export function getTriggeredAlerts(userId: string, limit = 50): TriggeredAlert[] {
  const allTriggered = cache.get<TriggeredAlert[]>(TRIGGERED_KEY) || [];
  const userAlerts = getAlerts(userId);
  const userAlertIds = new Set(userAlerts.map(a => a.id));

  return allTriggered
    .filter(t => userAlertIds.has(t.alertId))
    .slice(0, limit);
}

// 알림 읽음 처리
export function markAlertAsRead(triggeredId: string): boolean {
  const allTriggered = cache.get<TriggeredAlert[]>(TRIGGERED_KEY) || [];
  const triggered = allTriggered.find(t => t.id === triggeredId);

  if (!triggered) return false;

  triggered.read = true;
  cache.set(TRIGGERED_KEY, allTriggered);

  return true;
}

// 모든 알림 읽음 처리
export function markAllAsRead(userId: string): number {
  const allTriggered = cache.get<TriggeredAlert[]>(TRIGGERED_KEY) || [];
  const userAlerts = getAlerts(userId);
  const userAlertIds = new Set(userAlerts.map(a => a.id));

  let count = 0;
  allTriggered.forEach(t => {
    if (userAlertIds.has(t.alertId) && !t.read) {
      t.read = true;
      count++;
    }
  });

  cache.set(TRIGGERED_KEY, allTriggered);
  return count;
}

// 읽지 않은 알림 개수
export function getUnreadCount(userId: string): number {
  const triggered = getTriggeredAlerts(userId);
  return triggered.filter(t => !t.read).length;
}

// 알림 조건 체크 헬퍼
export function checkCondition(
  currentValue: number,
  operator: AlertOperator,
  targetValue: number,
  previousValue?: number
): boolean {
  switch (operator) {
    case 'GT':
      return currentValue > targetValue;
    case 'LT':
      return currentValue < targetValue;
    case 'EQ':
      return Math.abs(currentValue - targetValue) < 0.001;
    case 'CHANGE_PCT_UP':
      if (!previousValue) return false;
      const changeUp = ((currentValue - previousValue) / previousValue) * 100;
      return changeUp >= targetValue;
    case 'CHANGE_PCT_DOWN':
      if (!previousValue) return false;
      const changeDown = ((previousValue - currentValue) / previousValue) * 100;
      return changeDown >= targetValue;
    default:
      return false;
  }
}

// 쿨다운 체크
export function isInCooldown(alert: AlertConfig): boolean {
  if (!alert.lastTriggered) return false;
  const cooldownMs = alert.cooldown * 60 * 1000;
  return Date.now() - alert.lastTriggered < cooldownMs;
}

// 알림 트리거 (lastTriggered 업데이트)
export function triggerAlert(alertId: string): void {
  const allAlerts = cache.get<AlertConfig[]>(ALERTS_KEY) || [];
  const alert = allAlerts.find(a => a.id === alertId);

  if (alert) {
    alert.lastTriggered = Date.now();
    cache.set(ALERTS_KEY, allAlerts);
  }
}

// 알림 메시지 생성
export function generateAlertMessage(
  type: AlertType,
  target: string,
  operator: AlertOperator,
  currentValue: number,
  targetValue: number
): string {
  const formatValue = (v: number, t: AlertType) => {
    if (t === 'PRICE') return `$${v.toLocaleString()}`;
    if (t === 'GAS') return `${v} gwei`;
    if (t === 'DEFI_APY') return `${v.toFixed(2)}%`;
    if (t === 'VOLUME') return `$${(v / 1e6).toFixed(2)}M`;
    return v.toString();
  };

  const operatorText: Record<AlertOperator, string> = {
    GT: '초과',
    LT: '미만',
    EQ: '도달',
    CHANGE_PCT_UP: '상승',
    CHANGE_PCT_DOWN: '하락',
  };

  const typeText: Record<AlertType, string> = {
    PRICE: '가격',
    VOLUME: '거래량',
    WHALE: '고래 거래',
    GAS: '가스비',
    AIRDROP: '에어드랍',
    DEFI_APY: 'APY',
  };

  if (operator === 'CHANGE_PCT_UP' || operator === 'CHANGE_PCT_DOWN') {
    return `${target} ${typeText[type]}이(가) ${targetValue}% ${operatorText[operator]}했습니다! (현재: ${formatValue(currentValue, type)})`;
  }

  return `${target} ${typeText[type]}이(가) ${formatValue(targetValue, type)} ${operatorText[operator]} (현재: ${formatValue(currentValue, type)})`;
}

// SSE 이벤트 리스너
export function onAlert(callback: (alert: TriggeredAlert) => void): () => void {
  alertEmitter.on('alert', callback);
  return () => alertEmitter.off('alert', callback);
}

// 기본 알림 템플릿
export const alertTemplates = {
  priceAbove: (target: string, price: number): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'PRICE',
    name: `${target} 가격 ${price} 초과`,
    target,
    condition: { operator: 'GT', value: price },
    enabled: true,
    cooldown: 60,
  }),
  priceBelow: (target: string, price: number): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'PRICE',
    name: `${target} 가격 ${price} 미만`,
    target,
    condition: { operator: 'LT', value: price },
    enabled: true,
    cooldown: 60,
  }),
  priceChange: (target: string, percent: number, direction: 'up' | 'down'): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'PRICE',
    name: `${target} ${percent}% ${direction === 'up' ? '상승' : '하락'}`,
    target,
    condition: {
      operator: direction === 'up' ? 'CHANGE_PCT_UP' : 'CHANGE_PCT_DOWN',
      value: percent,
      timeframe: '1h',
    },
    enabled: true,
    cooldown: 30,
  }),
  gasBelow: (chain: string, gwei: number): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'GAS',
    name: `${chain} 가스 ${gwei} gwei 미만`,
    target: chain,
    condition: { operator: 'LT', value: gwei },
    enabled: true,
    cooldown: 15,
  }),
  apyAbove: (pool: string, apy: number): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'DEFI_APY',
    name: `${pool} APY ${apy}% 초과`,
    target: pool,
    condition: { operator: 'GT', value: apy },
    enabled: true,
    cooldown: 60,
  }),
  whaleAlert: (token: string, minUsd: number): Omit<AlertConfig, 'id' | 'createdAt' | 'userId'> => ({
    type: 'WHALE',
    name: `${token} $${(minUsd/1000).toFixed(0)}K+ 고래 거래`,
    target: token,
    condition: { operator: 'GT', value: minUsd },
    enabled: true,
    cooldown: 5,
  }),
};
