import type { Airdrop } from '../../types';

interface AirdropCardProps {
  airdrop: Airdrop;
}

const difficultyColors = {
  easy: 'bg-green-500/20 text-green-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  hard: 'bg-red-500/20 text-red-400',
};

const difficultyLabels = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
};

const statusColors = {
  active: 'bg-crypto-green/20 text-crypto-green',
  upcoming: 'bg-crypto-primary/20 text-crypto-primary',
  ended: 'bg-gray-500/20 text-gray-400',
};

const statusLabels = {
  active: '진행중',
  upcoming: '예정',
  ended: '종료',
};

export function AirdropCard({ airdrop }: AirdropCardProps) {
  return (
    <div className="card hover:border-crypto-primary/50 transition-colors">
      {/* 헤더 */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">{airdrop.name}</h3>
          <span className="text-sm text-gray-400 uppercase">{airdrop.symbol}</span>
        </div>
        <div className="flex space-x-2">
          <span className={`text-xs px-2 py-1 rounded ${statusColors[airdrop.status]}`}>
            {statusLabels[airdrop.status]}
          </span>
          <span className={`text-xs px-2 py-1 rounded ${difficultyColors[airdrop.difficulty]}`}>
            {difficultyLabels[airdrop.difficulty]}
          </span>
        </div>
      </div>

      {/* 설명 */}
      <p className="text-sm text-gray-300 mb-4 line-clamp-2">
        {airdrop.description}
      </p>

      {/* 메타 정보 */}
      <div className="flex items-center space-x-4 mb-4 text-sm">
        <div className="flex items-center space-x-1">
          <span className="text-gray-400">체인:</span>
          <span className="text-white">{airdrop.chain}</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-gray-400">카테고리:</span>
          <span className="text-white">{airdrop.category}</span>
        </div>
      </div>

      {/* 예상 가치 */}
      {airdrop.estimatedValue && (
        <div className="mb-4 p-3 rounded bg-crypto-dark/50 border border-crypto-border/50">
          <div className="text-xs text-gray-400 mb-1">예상 가치</div>
          <div className="text-lg font-bold text-crypto-green">{airdrop.estimatedValue}</div>
        </div>
      )}

      {/* 요구사항 */}
      <div className="mb-4">
        <div className="text-sm font-semibold text-gray-300 mb-2">참여 요구사항</div>
        <ul className="space-y-1">
          {airdrop.requirements.slice(0, 4).map((req, index) => (
            <li key={index} className="text-sm text-gray-400 flex items-start">
              <span className="text-crypto-primary mr-2">•</span>
              {req}
            </li>
          ))}
          {airdrop.requirements.length > 4 && (
            <li className="text-sm text-gray-500">
              +{airdrop.requirements.length - 4}개 더...
            </li>
          )}
        </ul>
      </div>

      {/* 링크 */}
      <div className="flex space-x-2 pt-4 border-t border-crypto-border/50">
        {airdrop.website && (
          <a
            href={airdrop.website}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs flex-1 text-center"
          >
            웹사이트
          </a>
        )}
        {airdrop.twitter && (
          <a
            href={`https://twitter.com/${airdrop.twitter}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs flex-1 text-center"
          >
            Twitter
          </a>
        )}
        {airdrop.telegram && (
          <a
            href={`https://t.me/${airdrop.telegram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs flex-1 text-center"
          >
            Telegram
          </a>
        )}
      </div>
    </div>
  );
}
