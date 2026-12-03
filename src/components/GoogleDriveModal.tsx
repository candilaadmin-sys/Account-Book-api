import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Trash2,
  DownloadCloud,
  FileSpreadsheet,
  FileText,
  Clock,
  ShieldCheck,
  LogOut,
  Upload,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import {
  initAuth,
  googleSignIn,
  googleSignOut,
  getAccessToken,
  getCurrentUser,
} from '../services/firebaseAuth';
import {
  uploadToGoogleDrive,
  listDriveBackups,
  downloadDriveFile,
  deleteDriveFile,
  GoogleDriveFile,
} from '../services/googleDriveService';
import { AccountBookBackup } from '../types';
import { formatCurrency } from '../utils/formatters';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({ isOpen, onClose }) => {
  const {
    activeCompany,
    currency,
    financialSummary,
    getBackupSnapshot,
    restoreBackupSnapshot,
    vendorSummaries,
    customerPayments,
    salaries,
    investments,
  } = useAccountBook();

  // Auth State
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Drive operations state
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);

  // Destructive Action Confirmation States
  const [fileToDelete, setFileToDelete] = useState<GoogleDriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [fileToRestore, setFileToRestore] = useState<GoogleDriveFile | null>(null);

  // Check Auth State on mount
  useEffect(() => {
    if (!isOpen) return;

    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
        fetchDriveFiles(token);
      },
      () => {
        setCurrentUser(null);
        setAccessToken(null);
      }
    );

    // Also check current token if already in memory
    getAccessToken().then((token) => {
      if (token) {
        setAccessToken(token);
        setCurrentUser(getCurrentUser());
        fetchDriveFiles(token);
      }
    });

    return () => unsubscribe();
  }, [isOpen]);

  const fetchDriveFiles = useCallback(async (token: string) => {
    setIsLoadingFiles(true);
    setActionErrorMessage(null);
    try {
      const files = await listDriveBackups(token);
      setDriveFiles(files);
    } catch (err: unknown) {
      console.error('Failed to list files:', err);
      const msg = err instanceof Error ? err.message : 'Could not retrieve files from Google Drive';
      setActionErrorMessage(msg);
    } finally {
      setIsLoadingFiles(false);
    }
  }, []);

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      setCurrentUser(result.user);
      setAccessToken(result.accessToken);
      await fetchDriveFiles(result.accessToken);
      setActionSuccessMessage('Signed in to Google Drive successfully');
      setTimeout(() => setActionSuccessMessage(null), 4000);
    } catch (err: unknown) {
      console.error('Google Sign In failed:', err);
      const msg = err instanceof Error ? err.message : 'Sign in failed';
      setAuthError(msg);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await googleSignOut();
      setCurrentUser(null);
      setAccessToken(null);
      setDriveFiles([]);
      setActionSuccessMessage('Signed out of Google Drive');
      setTimeout(() => setActionSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Save current account book backup to Drive
  const handleSaveToDrive = async () => {
    if (!accessToken) {
      setActionErrorMessage('Please sign in to Google Drive first.');
      return;
    }

    setIsSaving(true);
    setActionErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      const snapshot = getBackupSnapshot();
      const dateStr = new Date().toISOString().slice(0, 10);
      const cleanCompanyName = activeCompany.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `AccountBook_${cleanCompanyName}_${dateStr}_${Date.now().toString().slice(-4)}.json`;

      const savedFile = await uploadToGoogleDrive(
        accessToken,
        filename,
        JSON.stringify(snapshot, null, 2),
        'application/json',
        `Account book backup for ${activeCompany.name} exported on ${new Date().toLocaleString()}`
      );

      setActionSuccessMessage(`Successfully saved "${savedFile.name}" to your Google Drive!`);
      await fetchDriveFiles(accessToken);
    } catch (err: unknown) {
      console.error('Error saving to Drive:', err);
      const msg = err instanceof Error ? err.message : 'Failed to save to Google Drive';
      setActionErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Save textual audit report to Drive
  const handleSaveAuditReportToDrive = async () => {
    if (!accessToken) {
      setActionErrorMessage('Please sign in to Google Drive first.');
      return;
    }

    setIsSaving(true);
    setActionErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      const cleanCompanyName = activeCompany.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `AuditReport_${cleanCompanyName}_${dateStr}.txt`;

      const reportContent = `===============================================================
OFFICIAL ACCOUNT STATEMENT & AUDIT REPORT
Company: ${activeCompany.name}
Tax/Reg ID: ${activeCompany.taxNumber || 'N/A'}
Sector: ${activeCompany.industry || 'Commercial Enterprise'}
Generated At: ${new Date().toLocaleString()}
Base Currency: ${currency}
===============================================================

1. FINANCIAL OVERVIEW
---------------------------------------------------------------
- Total Net Profit: ${formatCurrency(financialSummary.totalProfit, currency)} (Margin: ${financialSummary.profitMarginPercent.toFixed(1)}%)
- Total Capital Injected: ${formatCurrency(financialSummary.totalInvest, currency)} (${investments.length} tranches)
- Total Salaries Disbursed: ${formatCurrency(financialSummary.totalSalary, currency)} (${salaries.length} records)
- Customer Revenue Collected: ${formatCurrency(financialSummary.totalRevenue, currency)}
- Total Vendor Payables (Due): ${formatCurrency(financialSummary.totalVendorDue, currency)}
- Customer Receivables (Pending): ${formatCurrency(financialSummary.totalCustomerReceivable, currency)}
- Net Cash Inflow: ${formatCurrency(financialSummary.netCashFlow, currency)}

2. NET VENDOR SUMMARY & PAYABLE DUES
---------------------------------------------------------------
${vendorSummaries
  .map(
    (v) =>
      `• ${v.name.padEnd(28)} [${v.category}] | Billed: ${formatCurrency(v.totalBilled, currency)} | Paid: ${formatCurrency(v.totalPaid, currency)} | Net Due: ${formatCurrency(v.netDue, currency)}`
  )
  .join('\n')}

3. CUSTOMER PAYMENTS & COLLECTIONS
---------------------------------------------------------------
${customerPayments
  .map(
    (c) =>
      `• Inv #${c.invoiceNumber} | ${c.customerName.padEnd(20)} | Total: ${formatCurrency(c.totalAmount, currency)} | Recv: ${formatCurrency(c.amountReceived, currency)} | Status: ${c.status.toUpperCase()}`
  )
  .join('\n')}

4. EQUITY INVESTMENTS
---------------------------------------------------------------
${investments
  .map(
    (i) =>
      `• ${i.investorName.padEnd(22)} | ${i.investmentType.padEnd(18)} | Amount: ${formatCurrency(i.amount, currency)} | Date: ${i.investmentDate}`
  )
  .join('\n')}

===============================================================
Certified and backed up via Company Account Book
`;

      const savedFile = await uploadToGoogleDrive(
        accessToken,
        filename,
        reportContent,
        'text/plain',
        `Audit statement for ${activeCompany.name}`
      );

      setActionSuccessMessage(`Successfully saved audit report "${savedFile.name}" to Google Drive!`);
      await fetchDriveFiles(accessToken);
    } catch (err: unknown) {
      console.error('Error saving audit report:', err);
      const msg = err instanceof Error ? err.message : 'Failed to save audit report';
      setActionErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Confirm and execute Restore
  const executeRestore = async () => {
    if (!accessToken || !fileToRestore) return;

    setIsRestoring(true);
    setActionErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      const content = await downloadDriveFile(accessToken, fileToRestore.id);
      const parsed = JSON.parse(content) as AccountBookBackup;

      if (!parsed.companies || !Array.isArray(parsed.companies)) {
        throw new Error('Invalid Account Book backup file format.');
      }

      restoreBackupSnapshot(parsed);
      setActionSuccessMessage(`Successfully restored data from "${fileToRestore.name}"!`);
      setFileToRestore(null);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: unknown) {
      console.error('Failed to restore file:', err);
      const msg = err instanceof Error ? err.message : 'Failed to restore backup';
      setActionErrorMessage(msg);
    } finally {
      setIsRestoring(false);
    }
  };

  // Confirm and execute Delete (Workspace API Destructive Requirement)
  const executeDelete = async () => {
    if (!accessToken || !fileToDelete) return;

    setIsDeleting(true);
    setActionErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      await deleteDriveFile(accessToken, fileToDelete.id);
      setActionSuccessMessage(`Deleted "${fileToDelete.name}" from Google Drive.`);
      setFileToDelete(null);
      await fetchDriveFiles(accessToken);
    } catch (err: unknown) {
      console.error('Failed to delete file:', err);
      const msg = err instanceof Error ? err.message : 'Failed to delete file';
      setActionErrorMessage(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Cloud className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Google Drive Cloud Storage</h3>
              <p className="text-xs text-slate-500">
                Save, back up, and sync your company account book to Google Drive
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {/* Notification Alerts */}
          {actionSuccessMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
          )}

          {actionErrorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{actionErrorMessage}</span>
            </div>
          )}

          {authError && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Section 1: Authentication State */}
          {!currentUser ? (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center space-y-3">
              <div className="w-12 h-12 bg-white rounded-full mx-auto flex items-center justify-center shadow-xs border border-slate-200">
                <Cloud className="w-6 h-6 text-blue-500" />
              </div>
              <div className="max-w-md mx-auto">
                <h4 className="text-sm font-bold text-slate-900">Connect Your Google Drive</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Authorize Google Drive access with your Google Account to safely store company financial ledgers, vendor payment records, and audit reports in your cloud storage.
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                {/* Official Material "Sign in with Google" button */}
                <button
                  id="btn-google-drive-signin"
                  type="button"
                  disabled={isAuthenticating}
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl shadow-xs text-xs font-semibold text-slate-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isAuthenticating ? 'Connecting...' : 'Sign in with Google'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'Google User'}
                    className="w-9 h-9 rounded-full border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                    {currentUser.displayName?.[0] || 'U'}
                  </div>
                )}
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{currentUser.displayName || 'Google User'}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-0.5">
                      <ShieldCheck className="w-2.5 h-2.5" /> Drive Connected
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">{currentUser.email}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors text-xs flex items-center gap-1"
                title="Disconnect from Google Drive"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Sign Out</span>
              </button>
            </div>
          )}

          {/* Section 2: Actions to Save / Backup */}
          {currentUser && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Backup & Export Actions
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1-Click Save JSON Backup */}
                <button
                  id="btn-save-backup-drive"
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveToDrive}
                  className="flex flex-col items-start text-left p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 bg-white hover:bg-blue-50/40 transition-all group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">.JSON</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                    {isSaving ? 'Saving to Drive...' : 'Save Full Ledger to Drive'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Back up {activeCompany.name} accounts, vendors, & salaries
                  </span>
                </button>

                {/* Save Audit Statement */}
                <button
                  id="btn-save-audit-drive"
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveAuditReportToDrive}
                  className="flex flex-col items-start text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 bg-white hover:bg-emerald-50/40 transition-all group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">.TXT</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                    Save Audit Statement
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Export executive profit, vendor dues, & receivables report
                  </span>
                </button>
              </div>

              {/* Section 3: Saved Files on Google Drive */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Files on Your Google Drive ({driveFiles.length})
                  </span>
                  <button
                    type="button"
                    disabled={isLoadingFiles}
                    onClick={() => accessToken && fetchDriveFiles(accessToken)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-100 flex items-center gap-1 text-[11px]"
                    title="Refresh file list"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {isLoadingFiles ? (
                  <div className="p-6 text-center text-xs text-slate-400">Loading files from Google Drive...</div>
                ) : driveFiles.length === 0 ? (
                  <div className="p-6 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                    No files saved to Google Drive yet. Click "Save Full Ledger to Drive" above to create your first backup!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {driveFiles.map((file) => {
                      const isJson = file.mimeType.includes('json') || file.name.endsWith('.json');
                      const modifiedFormatted = file.modifiedTime
                        ? new Date(file.modifiedTime).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Recent';

                      return (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition-all text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 pr-2">
                            <div className={`p-1.5 rounded-lg shrink-0 ${isJson ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                              {isJson ? <FileSpreadsheet className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                            </div>
                            <div className="min-w-0 truncate">
                              <div className="font-semibold text-slate-900 truncate" title={file.name}>
                                {file.name}
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                                <span>{modifiedFormatted}</span>
                                {file.size && <span>• {(Number(file.size) / 1024).toFixed(1)} KB</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Open in Google Drive */}
                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Open in Google Drive"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}

                            {/* Restore to App (only for JSON backups) */}
                            {isJson && (
                              <button
                                type="button"
                                onClick={() => setFileToRestore(file)}
                                className="px-2 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                title="Restore this backup into app"
                              >
                                Restore
                              </button>
                            )}

                            {/* Delete File (triggers confirmation dialog) */}
                            <button
                              type="button"
                              onClick={() => setFileToDelete(file)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                              title="Delete file from Google Drive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      </div>

      {/* CONFIRMATION DIALOG: Restoring from Google Drive (Mandatory explicit confirmation) */}
      {fileToRestore && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-indigo-600">
              <div className="p-2.5 rounded-xl bg-indigo-50">
                <DownloadCloud className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Restore Account Book Data?</h4>
                <p className="text-xs text-slate-500">Google Drive data import</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to restore the account ledger from{' '}
              <strong className="text-slate-900 font-mono">"{fileToRestore.name}"</strong>?
              This will overwrite the current in-memory ledger and company records with the records from this backup.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => setFileToRestore(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRestoring}
                onClick={executeRestore}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs disabled:opacity-50"
              >
                {isRestoring ? 'Restoring...' : 'Confirm & Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG: Deleting File from Google Drive (Mandatory explicit confirmation) */}
      {fileToDelete && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-60">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-xl bg-rose-50">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Delete File from Google Drive?</h4>
                <p className="text-xs text-slate-500">Workspace data modification</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-slate-900 font-mono">"{fileToDelete.name}"</strong> from your Google Drive?
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setFileToDelete(null)}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={executeDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
