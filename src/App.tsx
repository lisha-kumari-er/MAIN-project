import React from 'react';
import { Web3Provider } from './context/Web3Context';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { DonationModal } from './components/common/DonationModal';
import { IPFSViewerModal } from './components/common/IPFSViewerModal';

// Pages
import { LandingPage } from './components/pages/LandingPage';
import { BrowseCampaignsPage } from './components/pages/BrowseCampaignsPage';
import { CampaignDetailPage } from './components/pages/CampaignDetailPage';
import { BrowseNGOsPage } from './components/pages/BrowseNGOsPage';
import { TransparencyPage } from './components/pages/TransparencyPage';
import { BlockchainExplorerPage } from './components/pages/BlockchainExplorerPage';
import { DonorDashboardPage } from './components/pages/DonorDashboardPage';
import { NGODashboardPage } from './components/pages/NGODashboardPage';
import { SignerPortalPage } from './components/pages/SignerPortalPage';
import { PlatformAdminPage } from './components/pages/PlatformAdminPage';
import { AboutArchitecturePage } from './components/pages/AboutArchitecturePage';

const MainContent: React.FC = () => {
  const {
    activePage,
    campaigns,
    selectedCampaignId,
    isDonationModalOpen,
    setIsDonationModalOpen,
    selectedIpfsDoc,
    setSelectedIpfsDoc,
  } = useApp();

  const selectedCampaign = campaigns.find(c => c.id === selectedCampaignId) || campaigns[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      <Header />

      <main className="flex-1">
        {activePage === 'landing' && <LandingPage />}
        {activePage === 'campaigns' && <BrowseCampaignsPage />}
        {activePage === 'campaign-detail' && <CampaignDetailPage />}
        {activePage === 'ngos' && <BrowseNGOsPage />}
        {activePage === 'transparency' && <TransparencyPage />}
        {activePage === 'explorer' && <BlockchainExplorerPage />}
        {activePage === 'donor-dashboard' && <DonorDashboardPage />}
        {activePage === 'ngo-dashboard' && <NGODashboardPage />}
        {activePage === 'signer-portal' && <SignerPortalPage />}
        {activePage === 'admin-dashboard' && <PlatformAdminPage />}
        {activePage === 'about-project' && <AboutArchitecturePage />}
      </main>

      <Footer />

      {/* Global Modals */}
      <DonationModal
        campaign={selectedCampaign}
        isOpen={isDonationModalOpen}
        onClose={() => setIsDonationModalOpen(false)}
      />

      <IPFSViewerModal
        document={selectedIpfsDoc}
        onClose={() => setSelectedIpfsDoc(null)}
      />

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <Web3Provider>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </Web3Provider>
  );
}
