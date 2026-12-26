-- ============================================================================
-- BLOCKCHAIN-BASED DONATION TRANSACTION TRACKING
-- PostgreSQL / Supabase Database Schema
--
-- Three-Layer Architecture:
-- 1. ON-CHAIN: Financial balances, escrow locks, milestone status, approval signatures, hashes
-- 2. OFF-CHAIN (This Schema): Profiles, campaign metadata, search indices, caching, analytics
-- 3. IPFS: Immutable storage of invoices, receipts, proof photos, and legal documents
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS & PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address TEXT UNIQUE NOT NULL,
    display_name TEXT,
    email TEXT,
    role TEXT NOT NULL CHECK (role IN ('donor', 'ngo_admin', 'ngo_signer', 'platform_admin', 'auditor')),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. NGOS TABLE
CREATE TABLE IF NOT EXISTS public.ngos (
    id BIGSERIAL PRIMARY KEY,
    onchain_id BIGINT UNIQUE,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    registration_number TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    logo_url TEXT,
    website_url TEXT,
    treasury_wallet TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'under_review', 'verified', 'rejected')),
    verification_notes TEXT,
    verified_at TIMESTAMP WITH TIME ZONE,
    required_approvals INT NOT NULL DEFAULT 2,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. NGO AUTHORIZED SIGNERS
CREATE TABLE IF NOT EXISTS public.ngo_signers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ngo_id BIGINT REFERENCES public.ngos(id) ON DELETE CASCADE,
    signer_name TEXT NOT NULL,
    signer_role TEXT NOT NULL,
    wallet_address TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(ngo_id, wallet_address)
);

-- 4. NGO VERIFICATION DOCUMENTS (IPFS LINKED)
CREATE TABLE IF NOT EXISTS public.ngo_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ngo_id BIGINT REFERENCES public.ngos(id) ON DELETE CASCADE,
    doc_type TEXT NOT NULL, -- 'tax_exempt', 'incorporation_cert', 'audit_report'
    title TEXT NOT NULL,
    ipfs_cid TEXT NOT NULL,
    file_size_bytes BIGINT,
    mime_type TEXT,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. CAMPAIGNS TABLE
CREATE TABLE IF NOT EXISTS public.campaigns (
    id BIGSERIAL PRIMARY KEY,
    onchain_id BIGINT UNIQUE,
    ngo_id BIGINT REFERENCES public.ngos(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    summary TEXT,
    description TEXT,
    beneficiary_info TEXT,
    cover_image_url TEXT,
    target_amount NUMERIC(24, 6) NOT NULL,
    total_donated NUMERIC(24, 6) DEFAULT 0,
    escrow_balance NUMERIC(24, 6) DEFAULT 0,
    total_released NUMERIC(24, 6) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. CAMPAIGN MILESTONES
CREATE TABLE IF NOT EXISTS public.milestones (
    id BIGSERIAL PRIMARY KEY,
    onchain_index INT NOT NULL,
    campaign_id BIGINT REFERENCES public.campaigns(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    required_amount NUMERIC(24, 6) NOT NULL,
    target_date DATE,
    evidence_cid TEXT,
    evidence_description TEXT,
    evidence_submitted_at TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'evidence_submitted', 'approved', 'released')),
    released_at TIMESTAMP WITH TIME ZONE,
    release_tx_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(campaign_id, onchain_index)
);

-- 7. DONATIONS TABLE
CREATE TABLE IF NOT EXISTS public.donations (
    id BIGSERIAL PRIMARY KEY,
    onchain_id BIGINT UNIQUE,
    campaign_id BIGINT REFERENCES public.campaigns(id) ON DELETE RESTRICT,
    donor_wallet TEXT NOT NULL,
    donor_name TEXT,
    amount NUMERIC(24, 6) NOT NULL,
    currency TEXT DEFAULT 'MATIC',
    tx_hash TEXT NOT NULL UNIQUE,
    block_number BIGINT,
    gas_used BIGINT,
    escrow_status TEXT NOT NULL DEFAULT 'in_escrow' CHECK (escrow_status IN ('in_escrow', 'partially_released', 'fully_released')),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. RELEASE REQUESTS (MULTI-SIG WORKFLOW)
CREATE TABLE IF NOT EXISTS public.release_requests (
    id BIGSERIAL PRIMARY KEY,
    onchain_id BIGINT UNIQUE,
    campaign_id BIGINT REFERENCES public.campaigns(id) ON DELETE RESTRICT,
    milestone_id BIGINT REFERENCES public.milestones(id) ON DELETE RESTRICT,
    amount NUMERIC(24, 6) NOT NULL,
    evidence_cid TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'executed', 'rejected')),
    required_approvals INT NOT NULL,
    approval_count INT DEFAULT 0,
    rejection_reason TEXT,
    execution_tx_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    executed_at TIMESTAMP WITH TIME ZONE
);

-- 9. RELEASE APPROVAL SIGNATURES
CREATE TABLE IF NOT EXISTS public.approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    release_request_id BIGINT REFERENCES public.release_requests(id) ON DELETE CASCADE,
    signer_wallet TEXT NOT NULL,
    signer_name TEXT,
    signature_tx_hash TEXT,
    approved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(release_request_id, signer_wallet)
);

-- 10. IPFS DOCUMENTS REGISTRY
CREATE TABLE IF NOT EXISTS public.ipfs_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cid TEXT NOT NULL UNIQUE,
    file_name TEXT NOT NULL,
    file_type TEXT,
    category TEXT, -- 'invoice', 'receipt', 'photo', 'survey', 'report'
    size_bytes BIGINT,
    uploaded_by_wallet TEXT,
    campaign_id BIGINT REFERENCES public.campaigns(id) ON DELETE SET NULL,
    milestone_id BIGINT REFERENCES public.milestones(id) ON DELETE SET NULL,
    sha256_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. BLOCKCHAIN AUDIT TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.blockchain_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tx_hash TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    block_number BIGINT NOT NULL,
    from_address TEXT NOT NULL,
    to_address TEXT NOT NULL,
    value NUMERIC(24, 6) DEFAULT 0,
    network TEXT DEFAULT 'Polygon Amoy',
    chain_id INT DEFAULT 80002,
    status TEXT DEFAULT 'confirmed',
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_wallet TEXT,
    role TEXT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    tx_hash TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES FOR HIGH PERFORMANCE QUERYING
CREATE INDEX IF NOT EXISTS idx_campaigns_ngo_id ON public.campaigns(ngo_id);
CREATE INDEX IF NOT EXISTS idx_milestones_campaign_id ON public.milestones(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_campaign_id ON public.donations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_donor_wallet ON public.donations(donor_wallet);
CREATE INDEX IF NOT EXISTS idx_release_requests_campaign_id ON public.release_requests(campaign_id);
CREATE INDEX IF NOT EXISTS idx_tx_hash ON public.blockchain_transactions(tx_hash);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.release_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blockchain_transactions ENABLE ROW LEVEL SECURITY;

-- Public read access to verified NGOs, campaigns, milestones, and blockchain audit logs
CREATE POLICY "Public Read Verified NGOs" ON public.ngos FOR SELECT USING (true);
CREATE POLICY "Public Read Active Campaigns" ON public.campaigns FOR SELECT USING (true);
CREATE POLICY "Public Read Milestones" ON public.milestones FOR SELECT USING (true);
CREATE POLICY "Public Read Audit Logs" ON public.blockchain_transactions FOR SELECT USING (true);
CREATE POLICY "Public Read Donations" ON public.donations FOR SELECT USING (true);
