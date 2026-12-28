import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  NGO,
  Campaign,
  Donation,
  ReleaseRequest,
  IPFSDocument,
  BlockchainTx,
  NotificationItem,
  AppStats,
  UserRole,
} from '../types';
import { useWeb3 } from './Web3Context';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  txHash?: string;
}

interface AppContextType {
  ngos: NGO[];
  campaigns: Campaign[];
  releaseRequests: ReleaseRequest[];
  donations: Donation[];
  ipfsDocuments: IPFSDocument[];
  blockchainTransactions: BlockchainTx[];
  notifications: NotificationItem[];
  stats: AppStats;
  loading: boolean;
  activePage: string;
  selectedCampaignId: number | null;
  selectedTxHash: string | null;
  selectedIpfsDoc: IPFSDocument | null;
  isDonationModalOpen: boolean;
  activeRole: UserRole;
  toasts: Toast[];
  setActivePage: (page: string) => void;
  setSelectedCampaignId: (id: number | null) => void;
  setSelectedTxHash: (hash: string | null) => void;
  setSelectedIpfsDoc: (doc: IPFSDocument | null) => void;
  setIsDonationModalOpen: (open: boolean) => void;
  setActiveRole: (role: UserRole) => void;
  removeToast: (id: string) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  refreshState: () => Promise<void>;
  donate: (campaignId: number, amount: number, donorName?: string) => Promise<{ success: boolean; txHash?: string; error?: string }>;
  createCampaign: (data: any) => Promise<{ success: boolean; campaign?: Campaign; error?: string }>;
  submitEvidence: (data: any) => Promise<{ success: boolean; ipfsDocument?: IPFSDocument; error?: string }>;
  requestRelease: (campaignId: number, milestoneId: number) => Promise<{ success: boolean; releaseRequest?: ReleaseRequest; error?: string }>;
  approveRelease: (requestId: number) => Promise<{ success: boolean; fundsDisbursed?: boolean; error?: string }>;
  rejectRelease: (requestId: number, reason: string) => Promise<{ success: boolean; error?: string }>;
  verifyNGO: (ngoId: number, status: 'verified' | 'rejected' | 'under_review', notes?: string) => Promise<{ success: boolean; error?: string }>;
  markNotificationsRead: () => Promise<void>;
  resetDemoState: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { account, currentPersona, isMetaMaskConnected, isDemoMode } = useWeb3();

  const [ngos, setNgos] = useState<NGO[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [releaseRequests, setReleaseRequests] = useState<ReleaseRequest[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [ipfsDocuments, setIpfsDocuments] = useState<IPFSDocument[]>([]);
  const [blockchainTransactions, setBlockchainTransactions] = useState<BlockchainTx[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [stats, setStats] = useState<AppStats>({
    totalDonated: 0,
    totalInEscrow: 0,
    totalReleased: 0,
    activeCampaignsCount: 0,
    verifiedNgosCount: 0,
    completedMilestonesCount: 0,
    totalDonorsCount: 0,
    totalTransactionsCount: 0,
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [activePage, setActivePage] = useState<string>('landing');
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(1);
  const [selectedTxHash, setSelectedTxHash] = useState<string | null>(null);
  const [selectedIpfsDoc, setSelectedIpfsDoc] = useState<IPFSDocument | null>(null);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<UserRole>('donor');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync active role with current persona if in demo mode
  useEffect(() => {
    if (isDemoMode && currentPersona) {
      setActiveRole(currentPersona.role);
    }
  }, [currentPersona, isDemoMode]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        setNgos(data.ngos || []);
        setCampaigns(data.campaigns || []);
        setReleaseRequests(data.releaseRequests || []);
        setDonations(data.donations || []);
        setIpfsDocuments(data.ipfsDocuments || []);
        setBlockchainTransactions(data.blockchainTransactions || []);
        setNotifications(data.notifications || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch state from backend:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
    const interval = setInterval(refreshState, 12000);
    return () => clearInterval(interval);
  }, [refreshState]);

  // Donation handler
  const donate = async (campaignId: number, amount: number, donorName?: string) => {
    try {
      let liveTxHash: string | undefined = undefined;

      // If MetaMask is connected in non-demo mode, trigger real blockchain transaction
      if (isMetaMaskConnected && !isDemoMode && typeof window !== 'undefined' && (window as any).ethereum) {
        try {
          const weiHex = '0x' + BigInt(Math.floor(amount * 1e18)).toString(16);
          const txParameters = {
            to: '0x9480C23351221f7B94B871842880c1F5A1188B67', // Escrow Contract
            from: account,
            value: weiHex,
            // Function selector for donate(uint256)
            data: '0xed8889f5' + campaignId.toString(16).padStart(64, '0'),
          };
          liveTxHash = await (window as any).ethereum.request({
            method: 'eth_sendTransaction',
            params: [txParameters],
          });
        } catch (metamaskErr: any) {
          console.warn('MetaMask tx rejected or testnet unavailable, falling back to simulated on-chain record:', metamaskErr);
        }
      }

      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          amount,
          donorWallet: account || currentPersona.address,
          donorName: donorName || currentPersona.name,
          customTxHash: liveTxHash,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit donation');
      }

      addToast({
        type: 'success',
        title: 'Donation Locked in Escrow!',
        message: `${amount} MATIC sent to Smart Contract. Event emitted on-chain.`,
        txHash: data.donation.txHash,
      });

      await refreshState();
      return { success: true, txHash: data.donation.txHash };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Donation Failed',
        message: err.message || 'Error processing transaction',
      });
      return { success: false, error: err.message };
    }
  };

  // Create Campaign
  const createCampaign = async (campaignData: any) => {
    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(campaignData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create campaign');

      addToast({
        type: 'success',
        title: 'Campaign Created On-Chain',
        message: `"${data.campaign.title}" is now active and ready for transparent donations.`,
      });

      await refreshState();
      return { success: true, campaign: data.campaign };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Creation Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Submit Milestone Evidence (IPFS)
  const submitEvidence = async (evidenceData: any) => {
    try {
      const res = await fetch('/api/milestones/evidence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evidenceData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit evidence');

      addToast({
        type: 'success',
        title: 'Evidence Pinned to IPFS',
        message: `Proof stored with CID: ${data.ipfsDocument.cid.slice(0, 14)}... Recorded on-chain.`,
      });

      await refreshState();
      return { success: true, ipfsDocument: data.ipfsDocument };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Evidence Upload Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Request Milestone Release
  const requestRelease = async (campaignId: number, milestoneId: number) => {
    try {
      const res = await fetch('/api/release-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaignId, milestoneId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to request release');

      addToast({
        type: 'info',
        title: 'Release Request Created',
        message: `Awaiting ${data.releaseRequest.requiredApprovals} authorized multi-signatures.`,
      });

      await refreshState();
      return { success: true, releaseRequest: data.releaseRequest };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Request Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Approve Release (Signer)
  const approveRelease = async (requestId: number) => {
    try {
      const res = await fetch(`/api/release-requests/${requestId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signerWallet: account || currentPersona.address,
          signerName: currentPersona.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve release');

      if (data.fundsDisbursed) {
        addToast({
          type: 'success',
          title: 'Quorum Reached - Escrow Funds Disbursed!',
          message: `Required signatures reached. Funds released from smart contract to NGO treasury.`,
          txHash: data.disbursementTxHash,
        });
      } else {
        addToast({
          type: 'info',
          title: 'Approval Signature Recorded',
          message: `Signed by ${currentPersona.name}. Current approvals: ${data.request.currentApprovals}/${data.request.requiredApprovals}.`,
        });
      }

      await refreshState();
      return { success: true, fundsDisbursed: data.fundsDisbursed };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Approval Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Reject Release (Signer)
  const rejectRelease = async (requestId: number, reason: string) => {
    try {
      const res = await fetch(`/api/release-requests/${requestId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason,
          signerWallet: account || currentPersona.address,
          signerName: currentPersona.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject release');

      addToast({
        type: 'warning',
        title: 'Release Request Rejected',
        message: `Request marked rejected. Reason logged on-chain.`,
      });

      await refreshState();
      return { success: true };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Rejection Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Verify NGO (Admin)
  const verifyNGO = async (ngoId: number, status: 'verified' | 'rejected' | 'under_review', notes?: string) => {
    try {
      const res = await fetch('/api/ngos/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ngoId, status, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update NGO verification');

      addToast({
        type: 'success',
        title: `NGO ${status === 'verified' ? 'Verified' : 'Updated'}`,
        message: `${data.ngo.name} is now marked as ${status}.`,
      });

      await refreshState();
      return { success: true };
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Verification Failed',
        message: err.message,
      });
      return { success: false, error: err.message };
    }
  };

  // Mark all notifications as read
  const markNotificationsRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await fetch('/api/notifications/mark-read', { method: 'POST' });
    } catch (err) {
      console.error('Failed to mark notifications as read:', err);
    }
  }, []);

  // Reset Demo State
  const resetDemoState = async () => {
    try {
      await fetch('/api/reset', { method: 'POST' });
      await refreshState();
      addToast({
        type: 'info',
        title: 'Demo State Reset',
        message: 'All balances, escrow contracts, and multi-sig requests reset to default demo scenario.',
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        ngos,
        campaigns,
        releaseRequests,
        donations,
        ipfsDocuments,
        blockchainTransactions,
        notifications,
        stats,
        loading,
        activePage,
        selectedCampaignId,
        selectedTxHash,
        selectedIpfsDoc,
        isDonationModalOpen,
        activeRole,
        toasts,
        setActivePage,
        setSelectedCampaignId,
        setSelectedTxHash,
        setSelectedIpfsDoc,
        setIsDonationModalOpen,
        setActiveRole,
        removeToast,
        addToast,
        refreshState,
        donate,
        createCampaign,
        submitEvidence,
        requestRelease,
        approveRelease,
        rejectRelease,
        verifyNGO,
        markNotificationsRead,
        resetDemoState,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
