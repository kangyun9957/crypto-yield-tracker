import { useState, useEffect, useCallback } from 'react';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

export interface WalletState {
  address: string | null;
  chainId: number | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  // 저장된 지갑 주소 복원
  useEffect(() => {
    const savedAddress = localStorage.getItem('wallet_address');
    if (savedAddress && window.ethereum) {
      // 연결 상태 확인
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts.length > 0 && accounts[0].toLowerCase() === savedAddress.toLowerCase()) {
            setState(prev => ({
              ...prev,
              address: accounts[0],
              isConnected: true,
            }));

            // 체인 ID 가져오기
            window.ethereum?.request({ method: 'eth_chainId' }).then((chainId: string) => {
              setState(prev => ({ ...prev, chainId: parseInt(chainId, 16) }));
            });
          }
        });
    }
  }, []);

  // 계정/체인 변경 이벤트 리스너
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        // 연결 해제
        setState({
          address: null,
          chainId: null,
          isConnected: false,
          isConnecting: false,
          error: null,
        });
        localStorage.removeItem('wallet_address');
      } else {
        setState(prev => ({
          ...prev,
          address: accounts[0],
          isConnected: true,
        }));
        localStorage.setItem('wallet_address', accounts[0]);
      }
    };

    const handleChainChanged = (chainId: string) => {
      setState(prev => ({ ...prev, chainId: parseInt(chainId, 16) }));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  // 지갑 연결
  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setState(prev => ({
        ...prev,
        error: 'MetaMask가 설치되어 있지 않습니다.',
      }));
      return;
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const chainId = await window.ethereum.request({
        method: 'eth_chainId',
      });

      setState({
        address: accounts[0],
        chainId: parseInt(chainId, 16),
        isConnected: true,
        isConnecting: false,
        error: null,
      });

      localStorage.setItem('wallet_address', accounts[0]);
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error.message || '연결에 실패했습니다.',
      }));
    }
  }, []);

  // 지갑 연결 해제
  const disconnect = useCallback(() => {
    setState({
      address: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      error: null,
    });
    localStorage.removeItem('wallet_address');
  }, []);

  // 체인 변경 요청
  const switchChain = useCallback(async (chainId: number) => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });
    } catch (error: any) {
      console.error('Failed to switch chain:', error);
    }
  }, []);

  // 주소 축약
  const shortAddress = state.address
    ? `${state.address.slice(0, 6)}...${state.address.slice(-4)}`
    : null;

  return {
    ...state,
    shortAddress,
    connect,
    disconnect,
    switchChain,
    hasMetaMask: typeof window !== 'undefined' && !!window.ethereum,
  };
}

// 수동 주소 입력용 훅
export function useManualWallet() {
  const [address, setAddress] = useState<string | null>(() => {
    return localStorage.getItem('manual_wallet_address');
  });

  const setWalletAddress = useCallback((addr: string | null) => {
    if (addr && addr.match(/^0x[a-fA-F0-9]{40}$/)) {
      setAddress(addr);
      localStorage.setItem('manual_wallet_address', addr);
    } else if (!addr) {
      setAddress(null);
      localStorage.removeItem('manual_wallet_address');
    }
  }, []);

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null;

  return {
    address,
    shortAddress,
    setWalletAddress,
    isConnected: !!address,
  };
}
