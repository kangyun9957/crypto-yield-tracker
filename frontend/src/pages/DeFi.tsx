import { PoolTable } from '../components/defi/PoolTable';

export function DeFi() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">DeFi 수익률</h1>
        <p className="text-gray-400">
          다양한 체인과 프로토콜의 수익률 풀을 비교하세요.
        </p>
      </div>

      <div className="card">
        <PoolTable />
      </div>
    </div>
  );
}
