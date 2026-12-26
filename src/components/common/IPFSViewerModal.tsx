import React from 'react';
import {
  X,
  ExternalLink,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  HardDrive,
  Hash,
  Clock,
  User,
} from 'lucide-react';
import { IPFSDocument } from '../../types';

interface IPFSViewerModalProps {
  document: IPFSDocument | null;
  onClose: () => void;
}

export const IPFSViewerModal: React.FC<IPFSViewerModalProps> = ({ document, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!document) return null;

  const copyCID = () => {
    navigator.clipboard.writeText(document.cid);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${document.cid}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">
                IPFS Decentralized Evidence Document
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Content-Addressed • Tamper-Evident • Pinned on IPFS
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Document Preview Card */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100 text-sm">{document.fileName}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{document.description || 'Verified milestone release proof document.'}</p>
                  <div className="flex flex-wrap gap-2 mt-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                      Size: {(document.sizeBytes / 1024 / 1024).toFixed(2)} MB
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 uppercase font-mono">
                      Type: {document.category}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 flex items-center gap-1 font-mono">
                      <ShieldCheck className="w-3 h-3" />
                      IPFS Verified
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={gatewayUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow transition whitespace-nowrap"
              >
                <span>Pinata Gateway</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Document Image Preview if available */}
            {document.previewUrl && (
              <div className="mt-4 rounded-lg overflow-hidden border border-slate-800 relative max-h-52 bg-slate-900">
                <img
                  src={document.previewUrl}
                  alt={document.fileName}
                  className="w-full h-48 object-cover opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[11px] text-slate-300 font-mono bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
                    Document Visual Inspection Preview
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Cryptographic Hashes & Audit Information */}
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-950/50 border border-slate-800">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <HardDrive className="w-3 h-3 text-cyan-400" />
                  IPFS Content Identifier (CID)
                </span>
                <button
                  onClick={copyCID}
                  className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 transition"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'Copied' : 'Copy CID'}
                </button>
              </div>
              <code className="text-[12px] font-mono text-cyan-300 break-all bg-slate-900 px-2 py-1.5 rounded block border border-slate-850">
                {document.cid}
              </code>
            </div>

            <div className="p-3 rounded-lg bg-slate-950/50 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                <Hash className="w-3 h-3 text-emerald-400" />
                Cryptographic Integrity (SHA-256)
              </span>
              <code className="text-[11px] font-mono text-slate-300 break-all bg-slate-900 px-2 py-1.5 rounded block border border-slate-850">
                {document.sha256Hash}
              </code>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                <span className="text-slate-500 block">Uploaded By:</span>
                <span className="font-mono text-slate-300 truncate block mt-0.5">{document.uploadedBy}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/40 border border-slate-800">
                <span className="text-slate-500 block">Timestamp:</span>
                <span className="text-slate-300 block mt-0.5">{new Date(document.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Academic/Engineering Explanation */}
          <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-xs text-cyan-200 leading-relaxed">
            <strong className="text-cyan-400 font-semibold block mb-1">Why IPFS instead of on-chain storage?</strong>
            Storing a 3 MB PDF directly on the Polygon or Ethereum blockchain would require hundreds of dollars in gas fees and state bloat. By computing a cryptographic IPFS CID hash and storing only the CID on-chain in <code className="text-white font-mono">DonationEscrow.sol</code>, we achieve 100% cryptographic immutability while keeping transaction costs negligible.
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
