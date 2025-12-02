import { useState } from 'react';
import {
  useAlerts,
  useTriggeredAlerts,
  useCreateAlert,
  useDeleteAlert,
  useToggleAlert,
  useMarkAsRead,
  useMarkAllAsRead,
  useAlertStream,
  useNotificationPermission,
} from '../hooks/useAlerts';
import { Loading } from '../components/common/Loading';
import { AlertConfig, TriggeredAlert } from '../services/api';

// 알림 타입 아이콘
const typeIcons: Record<string, string> = {
  PRICE: '💰',
  VOLUME: '📊',
  WHALE: '🐋',
  GAS: '⛽',
  AIRDROP: '🪂',
  DEFI_APY: '🌾',
};

// 알림 타입 라벨
const typeLabels: Record<string, string> = {
  PRICE: '가격',
  VOLUME: '거래량',
  WHALE: '고래',
  GAS: '가스',
  AIRDROP: '에어드랍',
  DEFI_APY: 'DeFi APY',
};

// 연산자 라벨
const operatorLabels: Record<string, string> = {
  GT: '초과',
  LT: '미만',
  EQ: '도달',
  CHANGE_PCT_UP: '% 상승',
  CHANGE_PCT_DOWN: '% 하락',
};

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;
  return date.toLocaleDateString('ko-KR');
}

// 알림 생성 모달
function CreateAlertModal({
  isOpen,
  onClose,
  onCreate,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: any) => void;
}) {
  const [type, setType] = useState<string>('PRICE');
  const [target, setTarget] = useState('');
  const [operator, setOperator] = useState<string>('GT');
  const [value, setValue] = useState('');
  const [cooldown, setCooldown] = useState('60');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numValue = parseFloat(value);
    if (!target || isNaN(numValue)) return;

    onCreate({
      type,
      name: `${target} ${typeLabels[type]} ${numValue} ${operatorLabels[operator]}`,
      target,
      condition: { operator, value: numValue },
      cooldown: parseInt(cooldown) || 60,
    });

    onClose();
    setTarget('');
    setValue('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-crypto-card rounded-lg p-6 w-full max-w-md mx-4">
        <h3 className="text-lg font-bold mb-4">새 알림 만들기</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 알림 타입 */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">알림 유형</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-crypto-dark border border-gray-700 rounded-lg px-3 py-2 text-white"
            >
              {Object.entries(typeLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {typeIcons[key]} {label}
                </option>
              ))}
            </select>
          </div>

          {/* 대상 */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              {type === 'PRICE' ? '코인 ID (예: bitcoin)' :
               type === 'GAS' ? '체인 (예: ethereum)' :
               type === 'DEFI_APY' ? '풀 이름' : '대상'}
            </label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder={type === 'PRICE' ? 'bitcoin, ethereum...' :
                          type === 'GAS' ? 'ethereum, polygon...' : '입력...'}
              className="w-full bg-crypto-dark border border-gray-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          {/* 조건 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1">조건</label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full bg-crypto-dark border border-gray-700 rounded-lg px-3 py-2 text-white"
              >
                <option value="GT">초과 (&gt;)</option>
                <option value="LT">미만 (&lt;)</option>
                <option value="EQ">도달 (=)</option>
                <option value="CHANGE_PCT_UP">% 상승</option>
                <option value="CHANGE_PCT_DOWN">% 하락</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">값</label>
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'GAS' ? '30' : type === 'DEFI_APY' ? '10' : '50000'}
                className="w-full bg-crypto-dark border border-gray-700 rounded-lg px-3 py-2 text-white"
              />
            </div>
          </div>

          {/* 쿨다운 */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">재알림 방지 (분)</label>
            <input
              type="number"
              value={cooldown}
              onChange={(e) => setCooldown(e.target.value)}
              className="w-full bg-crypto-dark border border-gray-700 rounded-lg px-3 py-2 text-white"
            />
          </div>

          {/* 버튼 */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-600 rounded-lg hover:bg-gray-700 transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-crypto-blue rounded-lg hover:opacity-90 transition"
            >
              생성
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 알림 설정 카드
function AlertCard({
  alert,
  onToggle,
  onDelete,
}: {
  alert: AlertConfig;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`p-4 rounded-lg border ${
      alert.enabled ? 'bg-crypto-dark/50 border-gray-700' : 'bg-gray-800/30 border-gray-800'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{typeIcons[alert.type]}</span>
          <div>
            <h4 className={`font-medium ${!alert.enabled && 'text-gray-500'}`}>
              {alert.name}
            </h4>
            <p className="text-sm text-gray-400">
              {alert.target} · {alert.condition.value} {operatorLabels[alert.condition.operator]}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            className={`px-3 py-1 text-sm rounded-full transition ${
              alert.enabled
                ? 'bg-green-500/20 text-green-400'
                : 'bg-gray-600/20 text-gray-400'
            }`}
          >
            {alert.enabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={onDelete}
            className="p-1 text-gray-400 hover:text-red-400 transition"
          >
            ✕
          </button>
        </div>
      </div>
      {alert.lastTriggered && (
        <p className="text-xs text-gray-500 mt-2">
          마지막 알림: {formatTime(alert.lastTriggered)}
        </p>
      )}
    </div>
  );
}

// 트리거된 알림 아이템
function TriggeredAlertItem({
  alert,
  onMarkRead,
}: {
  alert: TriggeredAlert;
  onMarkRead: () => void;
}) {
  return (
    <div
      onClick={onMarkRead}
      className={`p-4 rounded-lg cursor-pointer transition ${
        alert.read
          ? 'bg-crypto-dark/30 border border-gray-800'
          : 'bg-crypto-blue/10 border border-crypto-blue/30'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl">{typeIcons[alert.type] || '🔔'}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{alert.alertName}</h4>
            {!alert.read && (
              <span className="w-2 h-2 bg-crypto-blue rounded-full"></span>
            )}
          </div>
          <p className="text-sm text-gray-300 mt-1">{alert.message}</p>
          <p className="text-xs text-gray-500 mt-2">{formatTime(alert.triggeredAt)}</p>
        </div>
      </div>
    </div>
  );
}

export function Alerts() {
  const [showModal, setShowModal] = useState(false);
  const [tab, setTab] = useState<'settings' | 'history'>('settings');

  const { data: alerts, isLoading: loadingAlerts } = useAlerts();
  const { data: triggered, isLoading: loadingTriggered } = useTriggeredAlerts();

  const createAlert = useCreateAlert();
  const deleteAlert = useDeleteAlert();
  const toggleAlert = useToggleAlert();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();

  const { permission, requestPermission } = useNotificationPermission();

  // 실시간 알림 스트림
  useAlertStream((alert) => {
    console.log('New alert received:', alert);
  });

  const handleCreate = async (data: any) => {
    try {
      await createAlert.mutateAsync(data);
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">알림 설정</h1>
        <div className="flex items-center gap-3">
          {permission !== 'granted' && (
            <button
              onClick={requestPermission}
              className="px-4 py-2 text-sm border border-gray-600 rounded-lg hover:bg-gray-700 transition"
            >
              🔔 브라우저 알림 허용
            </button>
          )}
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-crypto-blue rounded-lg hover:opacity-90 transition"
          >
            + 새 알림
          </button>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 p-1 bg-crypto-dark rounded-lg w-fit">
        <button
          onClick={() => setTab('settings')}
          className={`px-4 py-2 rounded-md transition ${
            tab === 'settings' ? 'bg-crypto-card' : 'hover:bg-crypto-card/50'
          }`}
        >
          알림 설정 ({alerts?.length || 0})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-md transition ${
            tab === 'history' ? 'bg-crypto-card' : 'hover:bg-crypto-card/50'
          }`}
        >
          알림 기록 ({triggered?.filter(t => !t.read).length || 0})
        </button>
      </div>

      {/* 알림 설정 탭 */}
      {tab === 'settings' && (
        <div className="card">
          {loadingAlerts ? (
            <Loading />
          ) : alerts?.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-4">🔔</p>
              <p className="text-gray-400">설정된 알림이 없습니다</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-4 px-6 py-2 bg-crypto-blue rounded-lg hover:opacity-90 transition"
              >
                첫 알림 만들기
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts?.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onToggle={() => toggleAlert.mutate(alert.id)}
                  onDelete={() => deleteAlert.mutate(alert.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 알림 기록 탭 */}
      {tab === 'history' && (
        <div className="card">
          {triggered && triggered.filter(t => !t.read).length > 0 && (
            <div className="flex justify-end mb-4">
              <button
                onClick={() => markAllAsRead.mutate()}
                className="text-sm text-crypto-blue hover:underline"
              >
                모두 읽음 처리
              </button>
            </div>
          )}

          {loadingTriggered ? (
            <Loading />
          ) : triggered?.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-4">📭</p>
              <p className="text-gray-400">알림 기록이 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {triggered?.map((alert) => (
                <TriggeredAlertItem
                  key={alert.id}
                  alert={alert}
                  onMarkRead={() => !alert.read && markAsRead.mutate(alert.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 빠른 알림 템플릿 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">빠른 알림 템플릿</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            onClick={() => handleCreate({
              type: 'PRICE',
              name: 'Bitcoin $100K 돌파',
              target: 'bitcoin',
              condition: { operator: 'GT', value: 100000 },
              cooldown: 60,
            })}
            className="p-4 bg-crypto-dark/50 rounded-lg border border-gray-700 hover:border-crypto-blue transition text-left"
          >
            <span className="text-2xl">💰</span>
            <p className="font-medium mt-2">Bitcoin $100K 돌파</p>
            <p className="text-sm text-gray-400">BTC 가격이 $100,000 초과 시</p>
          </button>

          <button
            onClick={() => handleCreate({
              type: 'GAS',
              name: 'ETH 가스 30 gwei 미만',
              target: 'ethereum',
              condition: { operator: 'LT', value: 30 },
              cooldown: 15,
            })}
            className="p-4 bg-crypto-dark/50 rounded-lg border border-gray-700 hover:border-crypto-blue transition text-left"
          >
            <span className="text-2xl">⛽</span>
            <p className="font-medium mt-2">ETH 가스 저렴할 때</p>
            <p className="text-sm text-gray-400">가스비가 30 gwei 미만일 때</p>
          </button>

          <button
            onClick={() => handleCreate({
              type: 'PRICE',
              name: 'ETH 10% 상승',
              target: 'ethereum',
              condition: { operator: 'CHANGE_PCT_UP', value: 10 },
              cooldown: 30,
            })}
            className="p-4 bg-crypto-dark/50 rounded-lg border border-gray-700 hover:border-crypto-blue transition text-left"
          >
            <span className="text-2xl">📈</span>
            <p className="font-medium mt-2">ETH 급등 알림</p>
            <p className="text-sm text-gray-400">ETH가 10% 이상 상승 시</p>
          </button>
        </div>
      </div>

      {/* 모달 */}
      <CreateAlertModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
