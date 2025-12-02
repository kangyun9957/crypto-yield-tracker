import axios from 'axios';
import {
  getAllActiveAlerts,
  checkCondition,
  isInCooldown,
  triggerAlert,
  saveTriggeredAlert,
  generateAlertMessage,
  AlertConfig,
  AlertType,
} from './alert-service';
import { getAllGasPrices } from './gas-tracker';

// 가격 캐시 (이전 가격 저장용)
const priceCache: Map<string, { price: number; timestamp: number }> = new Map();

// CoinGecko에서 가격 조회
async function fetchPrice(coinId: string): Promise<number | null> {
  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
      { timeout: 5000 }
    );
    return response.data[coinId]?.usd || null;
  } catch {
    return null;
  }
}

// 여러 코인 가격 한번에 조회
async function fetchPrices(coinIds: string[]): Promise<Map<string, number>> {
  const prices = new Map<string, number>();

  if (coinIds.length === 0) return prices;

  try {
    const ids = coinIds.join(',');
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      { timeout: 10000 }
    );

    for (const [id, data] of Object.entries(response.data)) {
      const priceData = data as { usd: number };
      if (priceData.usd) {
        prices.set(id, priceData.usd);
      }
    }
  } catch (error) {
    console.error('Failed to fetch prices:', error);
  }

  return prices;
}

// 가격 알림 체크
async function checkPriceAlerts(alerts: AlertConfig[]): Promise<void> {
  const priceAlerts = alerts.filter(a => a.type === 'PRICE');
  if (priceAlerts.length === 0) return;

  // 고유 코인 ID 추출
  const coinIds = [...new Set(priceAlerts.map(a => a.target))];
  const prices = await fetchPrices(coinIds);

  for (const alert of priceAlerts) {
    if (isInCooldown(alert)) continue;

    const currentPrice = prices.get(alert.target);
    if (!currentPrice) continue;

    // 이전 가격 (변동률 계산용)
    const cached = priceCache.get(alert.target);
    const previousPrice = cached?.price;

    // 조건 체크
    const triggered = checkCondition(
      currentPrice,
      alert.condition.operator,
      alert.condition.value,
      previousPrice
    );

    if (triggered) {
      triggerAlert(alert.id);
      saveTriggeredAlert({
        alertId: alert.id,
        alertName: alert.name,
        type: alert.type,
        target: alert.target,
        message: generateAlertMessage(
          alert.type,
          alert.target,
          alert.condition.operator,
          currentPrice,
          alert.condition.value
        ),
        currentValue: currentPrice,
        targetValue: alert.condition.value,
        triggeredAt: Date.now(),
        read: false,
      });

      console.log(`Alert triggered: ${alert.name} - Price: $${currentPrice}`);
    }

    // 캐시 업데이트
    priceCache.set(alert.target, { price: currentPrice, timestamp: Date.now() });
  }
}

// 가스 알림 체크
async function checkGasAlerts(alerts: AlertConfig[]): Promise<void> {
  const gasAlerts = alerts.filter(a => a.type === 'GAS');
  if (gasAlerts.length === 0) return;

  try {
    const gasPrices = await getAllGasPrices();
    const gasMap = new Map(gasPrices.map(g => [g.chain, g.standard]));

    for (const alert of gasAlerts) {
      if (isInCooldown(alert)) continue;

      const currentGas = gasMap.get(alert.target);
      if (!currentGas) continue;

      const triggered = checkCondition(
        currentGas,
        alert.condition.operator,
        alert.condition.value
      );

      if (triggered) {
        triggerAlert(alert.id);
        saveTriggeredAlert({
          alertId: alert.id,
          alertName: alert.name,
          type: alert.type,
          target: alert.target,
          message: generateAlertMessage(
            alert.type,
            alert.target,
            alert.condition.operator,
            currentGas,
            alert.condition.value
          ),
          currentValue: currentGas,
          targetValue: alert.condition.value,
          triggeredAt: Date.now(),
          read: false,
        });

        console.log(`Alert triggered: ${alert.name} - Gas: ${currentGas} gwei`);
      }
    }
  } catch (error) {
    console.error('Failed to check gas alerts:', error);
  }
}

// DeFi APY 알림 체크
async function checkDefiAlerts(alerts: AlertConfig[]): Promise<void> {
  const defiAlerts = alerts.filter(a => a.type === 'DEFI_APY');
  if (defiAlerts.length === 0) return;

  try {
    // DeFiLlama에서 풀 정보 조회
    const response = await axios.get('https://yields.llama.fi/pools', { timeout: 10000 });
    const pools = response.data.data;

    for (const alert of defiAlerts) {
      if (isInCooldown(alert)) continue;

      // 풀 이름으로 검색 (대소문자 무시)
      const pool = pools.find((p: any) =>
        p.symbol?.toLowerCase().includes(alert.target.toLowerCase()) ||
        p.pool?.toLowerCase().includes(alert.target.toLowerCase())
      );

      if (!pool) continue;

      const currentApy = pool.apy || 0;
      const triggered = checkCondition(
        currentApy,
        alert.condition.operator,
        alert.condition.value
      );

      if (triggered) {
        triggerAlert(alert.id);
        saveTriggeredAlert({
          alertId: alert.id,
          alertName: alert.name,
          type: alert.type,
          target: alert.target,
          message: generateAlertMessage(
            alert.type,
            pool.symbol || alert.target,
            alert.condition.operator,
            currentApy,
            alert.condition.value
          ),
          currentValue: currentApy,
          targetValue: alert.condition.value,
          triggeredAt: Date.now(),
          read: false,
        });

        console.log(`Alert triggered: ${alert.name} - APY: ${currentApy.toFixed(2)}%`);
      }
    }
  } catch (error) {
    console.error('Failed to check DeFi alerts:', error);
  }
}

// 모든 알림 체크 (주기적으로 호출)
export async function checkAllAlerts(): Promise<void> {
  const alerts = getAllActiveAlerts();
  if (alerts.length === 0) return;

  console.log(`Checking ${alerts.length} active alerts...`);

  await Promise.all([
    checkPriceAlerts(alerts),
    checkGasAlerts(alerts),
    checkDefiAlerts(alerts),
  ]);
}

// 알림 체커 시작 (30초 간격)
let intervalId: NodeJS.Timeout | null = null;

export function startAlertChecker(intervalMs = 30000): void {
  if (intervalId) {
    console.log('Alert checker already running');
    return;
  }

  console.log(`Starting alert checker with ${intervalMs}ms interval`);
  intervalId = setInterval(checkAllAlerts, intervalMs);

  // 즉시 한번 실행
  checkAllAlerts();
}

export function stopAlertChecker(): void {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log('Alert checker stopped');
  }
}
