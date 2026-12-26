import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '../types';

export interface WalletPersona {
  address: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  ngoId?: number;
  balance: string;
}

export const DEMO_PERSONAS: WalletPersona[] = [
  {
    address: '0x71C83e10A831a29B51E19859A0306E881B433E10',
    name: 'Ananya Sharma',
    role: 'donor',
    roleLabel: 'Verified Donor',
    balance: '12.45 MATIC',
  },
  {
    address: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A',
    name: 'Asha Mission Treasury',
    role: 'ngo_admin',
    roleLabel: 'NGO Admin (Asha Clean Water)',
    ngoId: 1,
    balance: '4.80 MATIC',
  },
  {
    address: '0x42B1B679aE50f9686cA1e42813580556276969C4',
    name: 'Dr. Ramesh Kulkarni',
    role: 'ngo_signer',
    roleLabel: 'NGO Signer 1 (Board Trustee)',
    ngoId: 1,
    balance: '2.10 MATIC',
  },
  {
    address: '0x91C7924eA53a8c51a0C582736C5B42d174778821',
    name: 'Sunita Deshmukh',
    role: 'ngo_signer',
    roleLabel: 'NGO Signer 2 (Chief Auditor)',
    ngoId: 1,
    balance: '3.65 MATIC',
  },
  {
    address: '0x15D98e82B02cA1659972FaB124C2d385150915D9',
    name: 'Prof. Amit Verma',
    role: 'ngo_signer',
    roleLabel: 'NGO Signer 3 (Community Rep)',
    ngoId: 1,
    balance: '1.90 MATIC',
  },
  {
    address: '0x00A1594F3b089c2019912049182390192847E99F',
    name: 'Platform Governance Admin',
    role: 'platform_admin',
    roleLabel: 'Platform Administrator',
    balance: '25.00 MATIC',
  },
];

interface Web3ContextType {
  account: string | null;
  currentPersona: WalletPersona;
  isMetaMaskInstalled: boolean;
  isMetaMaskConnected: boolean;
  networkName: string;
  chainId: number;
  isDemoMode: boolean;
  connectMetaMask: () => Promise<void>;
  disconnectWallet: () => void;
  switchPersona: (address: string) => void;
  toggleDemoMode: () => void;
  switchNetwork: (targetChainId: number) => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [account, setAccount] = useState<string | null>(DEMO_PERSONAS[0].address);
  const [currentPersona, setCurrentPersona] = useState<WalletPersona>(DEMO_PERSONAS[0]);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState<boolean>(false);
  const [isMetaMaskConnected, setIsMetaMaskConnected] = useState<boolean>(false);
  const [networkName, setNetworkName] = useState<string>('Polygon Amoy (Testnet)');
  const [chainId, setChainId] = useState<number>(80002);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      setIsMetaMaskInstalled(true);
      const eth = (window as any).ethereum;

      eth.request({ method: 'eth_accounts' })
        .then((accounts: string[]) => {
          if (accounts && accounts.length > 0) {
            setIsMetaMaskConnected(true);
            if (!isDemoMode) {
              setAccount(accounts[0]);
              setCurrentPersona({
                address: accounts[0],
                name: 'MetaMask User',
                role: 'donor',
                roleLabel: 'MetaMask Connected',
                balance: 'Connected',
              });
            }
          }
        })
        .catch(() => {});

      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setIsMetaMaskConnected(true);
          if (!isDemoMode) {
            setAccount(accounts[0]);
          }
        } else {
          setIsMetaMaskConnected(false);
          if (!isDemoMode) {
            setAccount(DEMO_PERSONAS[0].address);
            setCurrentPersona(DEMO_PERSONAS[0]);
          }
        }
      };

      const handleChainChanged = (newChainIdHex: string) => {
        const id = parseInt(newChainIdHex, 16);
        setChainId(id);
        if (id === 80002) setNetworkName('Polygon Amoy (Testnet)');
        else if (id === 11155111) setNetworkName('Ethereum Sepolia (Testnet)');
        else setNetworkName(`Chain ID: ${id}`);
      };

      eth.on?.('accountsChanged', handleAccountsChanged);
      eth.on?.('chainChanged', handleChainChanged);

      return () => {
        eth.removeListener?.('accountsChanged', handleAccountsChanged);
        eth.removeListener?.('chainChanged', handleChainChanged);
      };
    }
  }, [isDemoMode]);

  const connectMetaMask = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: 'eth_requestAccounts',
        });
        if (accounts && accounts.length > 0) {
          setIsMetaMaskConnected(true);
          setIsDemoMode(false);
          setAccount(accounts[0]);
          setCurrentPersona({
            address: accounts[0],
            name: `Wallet ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
            role: 'donor',
            roleLabel: 'MetaMask Connected',
            balance: 'Live Balance',
          });
        }
      } catch (err: any) {
        console.error('MetaMask connection rejected:', err);
      }
    } else {
      alert('MetaMask is not installed in your browser. Using Interactive Demo Mode with preconfigured college test wallets.');
    }
  };

  const disconnectWallet = () => {
    setIsMetaMaskConnected(false);
    setIsDemoMode(true);
    setCurrentPersona(DEMO_PERSONAS[0]);
    setAccount(DEMO_PERSONAS[0].address);
  };

  const switchPersona = (targetAddress: string) => {
    const found = DEMO_PERSONAS.find(p => p.address.toLowerCase() === targetAddress.toLowerCase());
    if (found) {
      setCurrentPersona(found);
      setAccount(found.address);
    }
  };

  const toggleDemoMode = () => {
    if (isDemoMode) {
      // Switch to live mode
      if (isMetaMaskInstalled) {
        connectMetaMask();
      } else {
        setIsDemoMode(false);
      }
    } else {
      setIsDemoMode(true);
      setCurrentPersona(DEMO_PERSONAS[0]);
      setAccount(DEMO_PERSONAS[0].address);
    }
  };

  const switchNetwork = async (targetChainId: number) => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const hex = '0x' + targetChainId.toString(16);
      try {
        await (window as any).ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: hex }],
        });
      } catch (switchError: any) {
        // If network needs to be added
        if (switchError.code === 4902 && targetChainId === 80002) {
          await (window as any).ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x13882',
                chainName: 'Polygon Amoy Testnet',
                nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
                rpcUrls: ['https://rpc-amoy.polygon.technology/'],
                blockExplorerUrls: ['https://amoy.polygonscan.com/'],
              },
            ],
          });
        }
      }
    } else {
      setChainId(targetChainId);
      setNetworkName(targetChainId === 80002 ? 'Polygon Amoy (Testnet)' : 'Ethereum Sepolia (Testnet)');
    }
  };

  return (
    <Web3Context.Provider
      value={{
        account,
        currentPersona,
        isMetaMaskInstalled,
        isMetaMaskConnected,
        networkName,
        chainId,
        isDemoMode,
        connectMetaMask,
        disconnectWallet,
        switchPersona,
        toggleDemoMode,
        switchNetwork,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
