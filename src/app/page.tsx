'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { SideNav } from '@/components/layout/SideNav';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { ExecutiveOverview } from '@/components/features/overview/ExecutiveOverview';
import { InventoryControl } from '@/components/features/inventory/InventoryControl';
import { QuotationGenerator } from '@/components/features/quotations/QuotationGenerator';
import { StatementOfAccount } from '@/components/features/soa/StatementOfAccount';
import { PurchasingReceiving } from '@/components/features/purchasing/PurchasingReceiving';
import { RequestForPayment } from '@/components/features/rfp/RequestForPayment';
import { SystemAuditTrail } from '@/components/features/admin/SystemAuditTrail';
import { CommandPaletteModal } from '@/components/navigation/CommandPaletteModal';
import { MobileNavDrawer } from '@/components/navigation/MobileNavDrawer';
import { BottomNav } from '@/components/navigation/BottomNav';
import { PWAInstallModal } from '@/components/modals/PWAInstallModal';
import { ExportModal } from '@/components/modals/ExportModal';
import { AddStockModal } from '@/components/modals/AddStockModal';
import { CreateQuotationModal } from '@/components/modals/CreateQuotationModal';
import { CreatePOModal } from '@/components/modals/CreatePOModal';
import { ReceivingReportModal } from '@/components/modals/ReceivingReportModal';
import { CreateRFPModal } from '@/components/modals/CreateRFPModal';
import { DocumentPrintModal } from '@/components/modals/DocumentPrintModal';
import { BarcodeScannerModal } from '@/components/scanner/BarcodeScannerModal';
import { BarcodeProductManagerModal } from '@/components/modals/BarcodeProductManagerModal';
import { QBOSyncQueueModal } from '@/components/modals/QBOSyncQueueModal';

import { ClientFormatROICalculatorModal } from '@/components/features/roi/ClientFormatROICalculatorModal';
import { RFQDocumentPreviewModal } from '@/components/features/rfq/RFQDocumentPreviewModal';
import { ClientAcceptanceModal } from '@/components/features/quotations/ClientAcceptanceModal';
import { VendorInvoiceModal } from '@/components/features/purchasing/VendorInvoiceModal';
import { ThreeWayMatchModal } from '@/components/features/purchasing/ThreeWayMatchModal';
import { CollectionAllocationModal } from '@/components/features/finance/CollectionAllocationModal';
import { StartupImportModal } from '@/components/features/admin/StartupImportModal';
import { NotificationCenter, useNotificationQueue } from '@/components/common/NotificationCenter';
import { AttentionBox } from '@/components/common/AttentionBox';
import {
  canAccessView,
  getFirstAllowedView,
  getViewHref,
  getViewTitle,
  resolveViewFromParam,
  type AppView,
} from '@/lib/navigation';
import {
  canApproveApprovalStage,
  canRejectApprovalStage,
  DEFAULT_ROLE,
  type Role,
  type ApprovalStage,
  selectRoleScopedDashboardData,
} from '@/lib/permissions';
import { focusPageTitle } from '@/lib/focus';
import {
  getApprovals,
  getAuditLogs,
  getInventory,
  getReadiness,
  getReplenishment,
  getRFQs,
  getQuotations,
  getPurchaseOrders,
  getQBOQueue,
  getRFPs,
  getSOA,
  getVendorInvoices,
  allocateCollection,
  createQuotation,
  acceptQuotation,
  calculateROI,
  createPurchaseOrder,
  createVendorInvoice,
  matchVendorInvoice,
  createRFP,
  receiveGoods,
  releaseRFP,
  syncQBOItem,
  addStock,
  addSoaRow,
  updateSoaRow,
  deleteSoaRow,
  resetDemo,
  setDemoRole,
  updateApproval,
} from '@/lib/api';

import {
  useDemoStore,
  DEFAULT_INVENTORY,
  DEFAULT_REPLENISHMENT_PLANNER,
  DEFAULT_RFQS,
  DEFAULT_QUOTATIONS,
  DEFAULT_APPROVALS,
  DEFAULT_SOA_ROWS,
  DEFAULT_COLLECTIONS,
  DEFAULT_PO_LIST,
  DEFAULT_VENDOR_INVOICES,
  DEFAULT_RFP_LIST,
  DEFAULT_QBO_QUEUE,
  DEFAULT_AUDIT_LOGS,
} from '@/lib/useDemoStore';

function WorkspaceLoadingFallback() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-canvas px-4">
      <AccustandardLogo size="md" />
      <p className="text-sm text-ink-muted">Loading workspace…</p>
    </div>
  );
}

export default function Home() {
  const [screenTitle, setScreenTitle] = useState<string | null>(null);

  return (
    <>
      <title>{screenTitle ? `${screenTitle} | AccuStandard ERP` : 'AccuStandard ERP'}</title>
      <Suspense fallback={<WorkspaceLoadingFallback />}>
        <WorkspaceContent onScreenTitleChange={setScreenTitle} />
      </Suspense>
    </>
  );
}

function WorkspaceContent({ onScreenTitleChange }: { onScreenTitleChange: (title: string) => void }) {
  const { resetDemoData } = useDemoStore();
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const [viewAsRole, setViewAsRole] = useState<Role>(DEFAULT_ROLE);
  const { notifications, notify: showNotification, dismiss: dismissNotification } = useNotificationQueue();
  const shouldFocusHeadingRef = useRef(false);

  const rawViewParam = searchParams.get('view');
  const requestedView = resolveViewFromParam(rawViewParam);
  const activeView: AppView =
    requestedView && canAccessView(viewAsRole, requestedView)
      ? requestedView
      : getFirstAllowedView(viewAsRole);

  useEffect(() => {
    const isFallback = requestedView === null || !canAccessView(viewAsRole, requestedView);
    const isExplicitOverview = rawViewParam === 'overview';
    if (isFallback || isExplicitOverview) {
      window.history.replaceState(null, '', getViewHref(activeView, pathname));
    }
  }, [activeView, pathname, rawViewParam, requestedView, viewAsRole]);

  useEffect(() => {
    onScreenTitleChange(getViewTitle(activeView));
  }, [activeView, onScreenTitleChange]);

  useEffect(() => {
    const handlePopState = () => {
      shouldFocusHeadingRef.current = true;
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!shouldFocusHeadingRef.current) return;
    shouldFocusHeadingRef.current = false;
    window.requestAnimationFrame(() => {
      focusPageTitle();
    });
  }, [activeView]);

  // Core Data Arrays
  const [inventoryList, setInventoryList] = useState(DEFAULT_INVENTORY);
  const [replenishmentList, setReplenishmentList] = useState(DEFAULT_REPLENISHMENT_PLANNER);
  const [rfqList, setRfqList] = useState(DEFAULT_RFQS);
  const [quotationsList, setQuotationsList] = useState(DEFAULT_QUOTATIONS);
  const [approvalsList, setApprovalsList] = useState(DEFAULT_APPROVALS);
  const [soaData, setSoaData] = useState({ rows: [] as any[] });
  const [collectionsList, setCollectionsList] = useState(DEFAULT_COLLECTIONS);
  const [poList, setPoList] = useState(DEFAULT_PO_LIST);
  const [vendorInvoices, setVendorInvoices] = useState<any[]>(DEFAULT_VENDOR_INVOICES);
  const [rfpList, setRfpList] = useState(DEFAULT_RFP_LIST);
  const [qboQueue, setQboQueue] = useState(DEFAULT_QBO_QUEUE);
  const [auditLogs, setAuditLogs] = useState(DEFAULT_AUDIT_LOGS);
  const [apiOnline, setApiOnline] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);
  const [dataState, setDataState] = useState<'loading' | 'live' | 'offline'>('loading');

  const roleScopedData = useMemo(() => selectRoleScopedDashboardData({
    role: viewAsRole,
    approvals: approvalsList,
    inventory: inventoryList,
    rfqs: rfqList,
    quotations: quotationsList,
    purchaseOrders: poList,
    soaRows: soaData.rows,
    qboQueue,
  }), [approvalsList, inventoryList, poList, qboQueue, quotationsList, rfqList, soaData.rows, viewAsRole]);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Drawers state
  const [isQboQueueOpen, setIsQboQueueOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isProductManagerOpen, setIsProductManagerOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isPwaInstallModalOpen, setIsPwaInstallModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportModalTitle, setExportModalTitle] = useState('');
  const [exportModalFilename, setExportModalFilename] = useState('accustandard_report');
  const [exportModalData, setExportModalData] = useState<object[]>([]);
  const [exportElementId, setExportElementId] = useState<string | undefined>(undefined);

  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printModalTitle, setPrintModalTitle] = useState('');
  const [printModalElementId, setPrintModalElementId] = useState('');
  const [printModalContent, setPrintModalContent] = useState<React.ReactNode>(null);

  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const [isCreateQuotationOpen, setIsCreateQuotationOpen] = useState(false);
  const [isCreatePOOpen, setIsCreatePOOpen] = useState(false);
  const [isPOReceivingModalOpen, setIsPOReceivingModalOpen] = useState(false);
  const [receivingPoId, setReceivingPoId] = useState<string | null>(null);
  const [isAddRFPOpen, setIsAddRFPOpen] = useState(false);

  // New Handoff Workflow Modals State
  const [isClientRoiOpen, setIsClientRoiOpen] = useState(false);
  const [isRfqPreviewOpen, setIsRfqPreviewOpen] = useState(false);
  const [isClientAcceptanceOpen, setIsClientAcceptanceOpen] = useState(false);
  const [isVendorInvoiceOpen, setIsVendorInvoiceOpen] = useState(false);
  const [isThreeWayMatchOpen, setIsThreeWayMatchOpen] = useState(false);
  const [isCollectionAllocationOpen, setIsCollectionAllocationOpen] = useState(false);
  const [isStartupImportOpen, setIsStartupImportOpen] = useState(false);
  const [selectedRfqData, setSelectedRfqData] = useState<any>(null);
  const [selectedPoData, setSelectedPoData] = useState<any>(null);

  // Backend-first hydration. Seed data remains an in-memory offline fallback.
  const hydrateFromApi = useCallback(async () => {
    setIsHydrating(true);
    setDataState('loading');
    try {
      const apiRequests = Promise.all([
        getReadiness(),
        getInventory(),
        getReplenishment(),
        getRFQs(),
        getQuotations(),
        getVendorInvoices(),
        getApprovals(),
        getSOA(),
        getPurchaseOrders(),
        getRFPs(),
        getQBOQueue(),
        getAuditLogs(),
      ]);
      let hydrationTimeout: ReturnType<typeof setTimeout> | undefined;
      const hydration = await Promise.race([
        apiRequests,
        new Promise<null>((resolve) => {
          hydrationTimeout = setTimeout(() => resolve(null), 4000);
        }),
      ]);
      if (hydrationTimeout) clearTimeout(hydrationTimeout);
      if (!hydration) {
        setApiOnline(false);
        setDataState('offline');
        setSoaData({ rows: DEFAULT_SOA_ROWS });
        return;
      }

      const [readiness, ...responses] = hydration;
      const [inventory, replenishment, rfqs, quotations, vendorInvoiceRows, approvals, soa, purchaseOrders, rfps, qboQueueData, logs] = responses;
      setApiOnline(readiness?.status === 'ready');
      setDataState(readiness?.status === 'ready' ? 'live' : 'offline');
      if (readiness?.status !== 'ready') setSoaData({ rows: DEFAULT_SOA_ROWS });
      if (Array.isArray(inventory)) setInventoryList(inventory);
      if (Array.isArray(replenishment)) setReplenishmentList(replenishment);
      if (Array.isArray(rfqs)) setRfqList(rfqs);
      if (Array.isArray(quotations)) setQuotationsList(quotations);
      if (Array.isArray(vendorInvoiceRows)) setVendorInvoices(vendorInvoiceRows);
      if (Array.isArray(approvals)) setApprovalsList(approvals);
      if (Array.isArray(soa)) setSoaData({ rows: soa });
      if (Array.isArray(purchaseOrders)) setPoList(purchaseOrders);
      if (Array.isArray(rfps)) setRfpList(rfps);
      if (Array.isArray(qboQueueData)) setQboQueue(qboQueueData);
      if (Array.isArray(logs)) setAuditLogs(logs);
    } catch {
      setApiOnline(false);
      setDataState('offline');
      setSoaData({ rows: DEFAULT_SOA_ROWS });
    } finally {
      setIsHydrating(false);
    }
  }, []);

  useEffect(() => {
    void hydrateFromApi();
  }, [hydrateFromApi]);

  // Audit Log Helper
  const addAuditLog = (action: string, actorRole: Role = viewAsRole) => {
    const newLog = {
      id: `log-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      user: actorRole,
      action,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Screen navigation with strict RBAC check and native History API
  const navigateToView = useCallback(
    (view: AppView, historyMode: 'push' | 'replace' = 'push') => {
      if (!canAccessView(viewAsRole, view)) {
        showNotification({
          severity: 'warning',
          title: 'Access restricted',
          message: `Role [${viewAsRole}] cannot access ${getViewTitle(view)}.`,
        });
        return;
      }
      const nextUrl = getViewHref(view, pathname);
      shouldFocusHeadingRef.current = true;
      if (historyMode === 'replace') {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }
    },
    [pathname, showNotification, viewAsRole],
  );

  const handleSelectTab = useCallback(
    (tab: string) => {
      const resolved = resolveViewFromParam(tab);
      if (!resolved) return;
      navigateToView(resolved, 'push');
    },
    [navigateToView],
  );

  // Handle Role Change & Auto-Navigate to Allowed Screen
  const handleChangeRole = (role: Role) => {
    setDemoRole(role);
    setViewAsRole(role);
    if (!canAccessView(role, activeView)) {
      const fallback = getFirstAllowedView(role);
      shouldFocusHeadingRef.current = true;
      window.history.replaceState(null, '', getViewHref(fallback, pathname));
    }
    showNotification({ severity: 'info', title: 'Demo role changed', message: `Switched role simulation view to ${role}.` });
    addAuditLog(`Role switched to [${role}]`, role);
  };

  // Handle Quotation Submit through the Go API (offline mode keeps a local preview)
  const handleSubmitQuotation = async (newQuote: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await createQuotation({
          qrn: newQuote.qrn,
          rfqNo: selectedRfqData?.rfqNo || newQuote.rfqNo || '',
          quotationDate: newQuote.quotationDate,
          clientName: newQuote.clientName,
          clientFacility: newQuote.clientFacility || newQuote.facilityName,
          clientAddress: newQuote.clientAddress || newQuote.address,
          itemDescription: newQuote.itemDescription,
          packaging: newQuote.packaging,
          unitPrice: Number(newQuote.unitPrice),
          quantity: Number(newQuote.quantity || 1),
          items: newQuote.items,
        });
        if (!saved) throw new Error('The API did not commit the quotation.');
        setQuotationsList((prev: any[]) => [saved, ...prev]);
        setSelectedRfqData(saved);
        showNotification({ severity: 'success', title: 'Quotation committed', message: `Quotation ${saved.qrn} saved through the Go API.` });
        addAuditLog(`Created Sales Quotation ${saved.qrn} through the Go API`);
        navigateToView('quotations');
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Quotation was not committed', message: error instanceof Error ? error.message : 'The API rejected the quotation.' });
        return false;
      }
    }

    const newRfq = {
      id: `rfq-${Date.now()}`,
      rfqNo: `RFQ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      customerName: newQuote.facilityName || newQuote.clientFacility || 'St. Claire General Hospital',
      address: newQuote.address || newQuote.clientAddress || 'Main Hospital Campus, Philippines',
      addressee: newQuote.clientName || 'Dr. Evelyn Harper',
      addresseePosition: 'Medical Director',
      contactPerson: `${newQuote.clientName || 'Procurement Officer'} (${newQuote.qrn})`,
      requestedBy: 'Sales Officer (Logged In)',
      censusPerDay: 180,
      dailyCensus: 180,
      lisConnectivity: true,
      expectedContractMonths: 36,
      marketingRoiStatus: 'ROI_COMPLETED',
      proposedSellingPrice: Number(newQuote.totalAmount || newQuote.unitPrice || 0),
      landedCostPerUnit: Number(newQuote.unitPrice || 0),
      expectedMarginPct: Number(newQuote.marginPct || 30.8),
    };

    setQuotationsList((prev: any[]) => [newQuote, ...prev]);
    setRfqList((prev: any[]) => [newRfq, ...prev]);
    setSelectedRfqData(newRfq);
    setInventoryList((prev) =>
      prev.map((item) => {
        if (item.sku === newQuote.sku) {
          const newReserved = item.reserved + (newQuote.quantity || 1);
          const newAvail = Math.max(0, item.onHand - newReserved);
          return { ...item, reserved: newReserved, available: newAvail };
        }
        return item;
      })
    );
    showNotification({ severity: 'info', title: 'Preview only', message: `Sales Quote ${newQuote.qrn} was not persisted because the API is offline.` });
    addAuditLog(`Demo-only preview of Sales Quote ${newQuote.qrn}`);
    navigateToView('quotations');
    return true;
  };

  // Handle Multi-SOA Collection Check Allocation (Dynamic Update of SOA Ledger)
  const handleAllocateCollection = async (
    checkNo: string,
    bank: string,
    checkAmount: number,
    allocations: { invoiceNo: string; amount: number }[]
  ): Promise<boolean> => {
    if (apiOnline) {
      try {
        const result = await allocateCollection({
          checkNo,
          bank,
          amount: checkAmount,
          allocations,
        });
        if (!result) throw new Error('The API did not commit the collection allocation.');
        const refreshedSoa = await getSOA();
        if (Array.isArray(refreshedSoa)) setSoaData({ rows: refreshedSoa });
        showNotification({ severity: 'success', title: 'Collection committed', message: `Collection ${checkNo} committed to the Go API. SOA refreshed.` });
        addAuditLog(`Committed Multi-SOA Check #${checkNo} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Collection was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    const totalAllocated = allocations.reduce((sum, allocation) => sum + allocation.amount, 0);
    const unappliedCredit = Math.max(0, checkAmount - totalAllocated);

    showNotification({ severity: 'info', title: 'Preview only', message: `Multi-SOA Check #${checkNo} was not persisted or queued for sync.` });
    addAuditLog(`Demo-only preview of Multi-SOA Check #${checkNo} (Unapplied Credit: ₱${unappliedCredit.toLocaleString()})`);
    return true;
  };

  // Handle Goods Receipt Receiving (Dynamic Inventory, PO & WMA Cost Update)
  const handleReceivePO = async (poId: string, receivedQty: number, details?: { batchNumber?: string; serialNumber?: string }): Promise<boolean> => {
    const targetPo = poList.find((po) => po.id === poId);
    if (!targetPo || receivedQty <= 0) {
      showNotification({ severity: 'error', title: 'Receiving blocked', message: 'Select a valid PO and enter a positive quantity.' });
      return false;
    }
    if (targetPo.rrQtyReceived + receivedQty > targetPo.poQty) {
      showNotification({ severity: 'error', title: 'Receiving blocked', message: `Receipt exceeds ${targetPo.poNumber} approved quantity.` });
      addAuditLog(`Blocked over-receipt attempt for PO ${targetPo.poNumber}`);
      return false;
    }

    if (apiOnline) {
      try {
        const saved = await receiveGoods({
          poNumber: targetPo.poNumber,
          qtyReceived: receivedQty,
          batchNumber: details?.batchNumber,
          serialNumber: details?.serialNumber,
          locationCode: (targetPo as any).locationCode || 'PH-CENTRAL',
        });
        if (!saved) throw new Error('The API did not commit the goods receipt.');
        setPoList((prev) => prev.map((po) => (
          po.id === saved.id || po.poNumber === saved.poNumber ? saved : po
        )));
        const refreshedInventory = await getInventory();
        if (Array.isArray(refreshedInventory)) setInventoryList(refreshedInventory);
        showNotification({ severity: 'success', title: 'Goods receipt committed', message: `Goods receipt for ${targetPo.poNumber} committed to the Go API.` });
        addAuditLog(`Committed ${receivedQty} units for PO ${targetPo.poNumber} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Goods receipt was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    setPoList((prev) =>
      prev.map((po) => {
        if (po.id === poId) {
          const newRR = po.rrQtyReceived + receivedQty;
          const newStatus = newRR >= po.poQty ? 'AWAITING_VENDOR_INVOICE' : 'PARTIALLY_RECEIVED';
          return { ...po, rrQtyReceived: newRR, status: newStatus };
        }
        return po;
      })
    );

    if (targetPo) {
      setInventoryList((prev) => {
        const existingIndex = prev.findIndex((item) => item.sku === targetPo.sku);
        if (existingIndex >= 0) {
          return prev.map((item, idx) => {
            if (idx === existingIndex) {
              const oldQty = item.onHand;
              const oldWma = item.wmaCost || 500;
              const incomingUnitCost = targetPo.totalAmount / targetPo.poQty;
              const newWma = Number(((oldQty * oldWma + receivedQty * incomingUnitCost) / (oldQty + receivedQty)).toFixed(2));

              const newOnHand = oldQty + receivedQty;
              const newAvail = newOnHand - item.reserved;
              return { ...item, onHand: newOnHand, available: newAvail, wmaCost: newWma };
            }
            return item;
          });
        } else {
          const incomingUnitCost = targetPo.totalAmount / targetPo.poQty;
          return [
            ...prev,
            {
              id: `inv-${Date.now()}`,
              sku: targetPo.sku || 'ACC-CULT-101',
              description: targetPo.itemDescription || 'Received Goods Batch',
              itemClass: targetPo.itemClass || 'Class 1 (Fast-Moving)',
              location: 'Central Depot (PH)',
              lotNumber: details?.batchNumber || `LOT-2026-${Math.floor(100 + Math.random() * 900)}`,
              expiryDate: '2028-06-30',
              onHand: receivedQty,
              reserved: 0,
              available: receivedQty,
              unit: 'Boxes',
              wmaCost: Number(incomingUnitCost.toFixed(2)),
              status: 'NORMAL',
            },
          ];
        }
      });
    }

    showNotification({ severity: 'info', title: 'Preview only', message: `Goods receipt for PO ${targetPo.poNumber} was not persisted.` });
    addAuditLog(`Demo-only preview of ${receivedQty} units for PO ${targetPo.poNumber}`);
    return true;
  };

  // Handle RFP Release
  const handleReleaseRFP = async (id: string, bank: string, refNo: string): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await releaseRFP(id, { bank, refNo });
        if (!saved) throw new Error('The API did not commit the RFP release.');
        setRfpList((prev) => prev.map((rfp) => (
          rfp.id === saved.id || rfp.rfpNo === saved.rfpNo ? saved : rfp
        )));
        showNotification({ severity: 'success', title: 'RFP release committed', message: `RFP ${saved.rfpNo || id} release committed to the Go API.` });
        addAuditLog(`Committed RFP release ${saved.rfpNo || id} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'RFP release was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    showNotification({ severity: 'info', title: 'Preview only', message: `RFP #${id} release was not persisted or marked paid.` });
    addAuditLog(`Demo-only preview of RFP #${id} disbursement from ${bank}`);
    return true;
  };

  // Handle Add Stock Batch through the Go API
  const handleAddStock = async (newStock: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await addStock({
          sku: newStock.sku,
          description: newStock.description,
          location: newStock.location,
          batchNumber: newStock.lotNumber,
          expiryDate: newStock.expiryDate,
          qty: Number(newStock.qty ?? newStock.onHand),
        });
        if (!saved) throw new Error('The API did not commit the stock batch.');
        const refreshedInventory = await getInventory();
        if (Array.isArray(refreshedInventory)) setInventoryList(refreshedInventory);
        showNotification({ severity: 'success', title: 'Stock batch committed', message: `Stock batch ${saved.lotNumber || newStock.lotNumber} (${saved.sku || newStock.sku}) saved through the Go API.` });
        addAuditLog(`Added stock batch ${saved.lotNumber || newStock.lotNumber} (${saved.sku || newStock.sku}) through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Stock batch was not committed', message: error instanceof Error ? error.message : 'The API rejected the stock batch.' });
        return false;
      }
    }

    setInventoryList((prev) => [
      {
        id: `inv-${Date.now()}`,
        sku: newStock.sku,
        description: newStock.description,
        itemClass: newStock.itemClass || 'Class 1 (Fast-Moving)',
        location: newStock.location,
        lotNumber: newStock.lotNumber,
        expiryDate: newStock.expiryDate,
        onHand: newStock.qty,
        reserved: 0,
        available: newStock.qty,
        unit: newStock.unit || 'Boxes',
        wmaCost: 500.0,
        status: 'NORMAL',
      },
      ...prev,
    ]);
    showNotification({ severity: 'info', title: 'Preview only', message: `Stock batch ${newStock.lotNumber} (${newStock.sku}) was not persisted because the API is offline.` });
    addAuditLog(`Demo-only preview of stock batch ${newStock.lotNumber} (${newStock.sku})`);
    return true;
  };

  // Handle SOA row mutations through the Go API
  const handleAddSoaRow = async (payload: any): Promise<boolean> => {
    try {
      const result = await addSoaRow({ ...payload, soaNumber: 'SOA-2026-0301' });
      if (!result) throw new Error('The API did not commit the statement row.');
      const refreshedSoa = await getSOA();
      if (Array.isArray(refreshedSoa)) setSoaData({ rows: refreshedSoa });
      else if (Array.isArray(result.rows)) setSoaData({ rows: result.rows });
      showNotification({ severity: 'success', title: 'Statement row added', message: `Invoice ${result.row?.salesInvoiceNo || payload.salesInvoiceNo} was added and statement totals were recalculated.` });
      addAuditLog(`Added invoice ${result.row?.salesInvoiceNo || payload.salesInvoiceNo} to SOA ledger through the Go API`);
      return true;
    } catch (error) {
      showNotification({ severity: 'error', title: 'Statement row was not added', message: error instanceof Error ? error.message : 'The API rejected the statement row.' });
      return false;
    }
  };

  const handleUpdateSoaRow = async (id: string, payload: any): Promise<boolean> => {
    try {
      const result = await updateSoaRow(id, { ...payload, soaNumber: 'SOA-2026-0301' });
      if (!result) throw new Error('The API did not commit the statement update.');
      const refreshedSoa = await getSOA();
      if (Array.isArray(refreshedSoa)) setSoaData({ rows: refreshedSoa });
      else if (Array.isArray(result.rows)) setSoaData({ rows: result.rows });
      showNotification({ severity: 'success', title: 'Statement row updated', message: `Invoice ${result.row?.salesInvoiceNo || payload.salesInvoiceNo} was updated and statement totals were recalculated.` });
      addAuditLog(`Updated invoice ${result.row?.salesInvoiceNo || payload.salesInvoiceNo} on SOA ledger through the Go API`);
      return true;
    } catch (error) {
      showNotification({ severity: 'error', title: 'Statement row was not updated', message: error instanceof Error ? error.message : 'The API rejected the statement update.' });
      return false;
    }
  };

  const handleDeleteSoaRow = async (id: string, salesInvoiceNo: string): Promise<boolean> => {
    try {
      const result = await deleteSoaRow(id || salesInvoiceNo);
      if (!result) throw new Error('The API did not commit the statement removal.');
      const refreshedSoa = await getSOA();
      if (Array.isArray(refreshedSoa)) setSoaData({ rows: refreshedSoa });
      else if (Array.isArray(result.rows)) setSoaData({ rows: result.rows });
      showNotification({ severity: 'success', title: 'Statement row removed', message: `Invoice ${salesInvoiceNo} was removed and statement totals were recalculated.` });
      addAuditLog(`Removed invoice ${salesInvoiceNo} from SOA ledger through the Go API`);
      return true;
    } catch (error) {
      showNotification({ severity: 'error', title: 'Statement row was not removed', message: error instanceof Error ? error.message : 'The API rejected the statement removal.' });
      return false;
    }
  };

  // Handle Client Acceptance through the Go API
  const handleConfirmAcceptance = async (evidence: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await acceptQuotation(evidence.quotationId, {
          clientApprover: evidence.clientApprover,
          signer: evidence.clientApprover,
          attachmentName: evidence.fileName,
          fileName: evidence.fileName,
          approvalDate: evidence.approvalDate,
          clientPONumber: evidence.clientPONumber,
          clientPoReference: evidence.clientPONumber,
          remarks: evidence.remarks,
        });
        if (!saved) throw new Error('The API did not record the client acceptance.');
        setQuotationsList((prev: any[]) => prev.map((q) => (q.id === saved.id || q.qrn === saved.qrn ? saved : q)));
        showNotification({ severity: 'success', title: 'Client acceptance recorded', message: `Acceptance evidence for ${saved.qrn} was saved and order fulfillment is now enabled.` });
        addAuditLog(`Recorded client acceptance evidence for ${saved.qrn} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Client acceptance was not recorded', message: error instanceof Error ? error.message : 'The API rejected the acceptance evidence.' });
        return false;
      }
    }

    setQuotationsList((prev: any[]) =>
      prev.map((q) => (q.qrn === evidence.quotationId || q.id === evidence.quotationId ? { ...q, status: 'CLIENT_APPROVED' } : q))
    );
    showNotification({ severity: 'info', title: 'Preview only', message: 'Client acceptance evidence was not persisted because the API is offline.' });
    addAuditLog(`Demo-only preview of client acceptance evidence (${evidence.clientPONumber})`);
    return true;
  };

  // Handle Vendor Invoice creation through the Go API
  const handleSaveVendorInvoice = async (inv: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await createVendorInvoice({
          invoiceNumber: inv.invoiceNo,
          invoiceNo: inv.invoiceNo,
          poNumber: inv.poNo,
          poNo: inv.poNo,
          vendorName: inv.vendorName,
          invoiceDate: inv.invoiceDate,
          totalAmount: Number(inv.amount),
          amount: Number(inv.amount),
          taxAmount: Number(inv.taxAmount || 0),
          attachmentName: inv.fileName,
          fileName: inv.fileName,
          remarks: inv.remarks,
        });
        if (!saved) throw new Error('The API did not record the vendor invoice.');
        setVendorInvoices((prev) => [saved, ...prev]);
        const refreshedPOs = await getPurchaseOrders();
        if (Array.isArray(refreshedPOs)) setPoList(refreshedPOs);
        showNotification({ severity: 'success', title: 'Vendor invoice recorded', message: `Vendor invoice ${saved.invoiceNumber} was saved against ${saved.poNumber}.` });
        addAuditLog(`Recorded vendor invoice ${saved.invoiceNumber} for ${saved.poNumber} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Vendor invoice was not recorded', message: error instanceof Error ? error.message : 'The API rejected the vendor invoice.' });
        return false;
      }
    }

    showNotification({ severity: 'info', title: 'Preview only', message: `Vendor invoice ${inv.invoiceNo} was not persisted because the API is offline.` });
    addAuditLog(`Demo-only preview of Vendor Invoice ${inv.invoiceNo} for PO ${inv.poNo}`);
    return true;
  };

  // Handle 3-Way Match verification through the Go API
  const handleConfirmThreeWayMatch = async (match: any): Promise<boolean> => {
    const invoice = vendorInvoices.find((item) => item.invoiceNumber === match.invNo || item.poNumber === match.poNo);
    if (apiOnline) {
      if (!invoice) {
        showNotification({ severity: 'error', title: '3-way match blocked', message: 'Record the vendor invoice before running the 3-way match.' });
        return false;
      }
      try {
        const result = await matchVendorInvoice(invoice.id || invoice.invoiceNumber);
        if (!result) throw new Error('The API did not run the 3-way match.');
        const connectedInvoice = result.invoiceNumber || match.invNo || invoice.invoiceNumber;
        if (!result.matched) {
          showNotification({ severity: 'warning', title: '3-way match found a variance', message: `Quantity variance: ${result.qtyDelta} units; unit price variance: ₱${Number(result.unitPriceDelta || 0).toFixed(2)}; amount variance: ₱${Number(result.amountDelta || 0).toFixed(2)}.` });
          addAuditLog(`3-way match variance for ${connectedInvoice} against ${result.poNumber || match.poNo}`);
          const refreshedInvoices = await getVendorInvoices();
          if (Array.isArray(refreshedInvoices)) setVendorInvoices(refreshedInvoices);
          return false;
        }
        const refreshedInvoices = await getVendorInvoices();
        if (Array.isArray(refreshedInvoices)) setVendorInvoices(refreshedInvoices);
        const refreshedPOs = await getPurchaseOrders();
        if (Array.isArray(refreshedPOs)) setPoList(refreshedPOs);
        showNotification({ severity: 'success', title: '3-way match verified', message: `Vendor invoice ${connectedInvoice} matches ${result.poNumber || match.poNo} and payment is now eligible for an RFP.` });
        addAuditLog(`Verified 3-way match for ${connectedInvoice} against ${result.poNumber || match.poNo} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: '3-way match failed', message: error instanceof Error ? error.message : 'The API rejected the 3-way match.' });
        return false;
      }
    }

    showNotification({ severity: 'info', title: 'Preview only', message: '3-way match evidence was not persisted because the API is offline.' });
    addAuditLog(`Demo-only preview of 3-Way Match verification for PO ${match.poNo}`);
    return true;
  };

  // Handle Purchase Order Submit
  const handleSubmitPO = async (newPO: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await createPurchaseOrder(newPO);
        if (!saved) throw new Error('The API did not commit the purchase order.');
        setPoList((prev) => [saved, ...prev]);
        const refreshedApprovals = await getApprovals();
        if (Array.isArray(refreshedApprovals)) setApprovalsList(refreshedApprovals);
        showNotification({ severity: 'success', title: 'Purchase order committed', message: `Purchase order ${saved.poNumber} committed to the Go API.` });
        addAuditLog(`Committed Purchase Order ${saved.poNumber} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Purchase order was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    setPoList((prev) => [newPO, ...prev]);
    setApprovalsList((prev) => [
      {
        id: `app-po-${Date.now()}`,
        qrn: newPO.poNumber,
        type: 'Purchase Order',
        maker: 'Purchasing Officer',
        reviewerStatus: 'APPROVED',
        gmStatus: 'PENDING',
        boardStatus: 'PENDING',
        totalAmount: newPO.totalAmount,
        createdAt: new Date().toISOString(),
        ownerRole: 'Bookkeeper',
        currentStage: 'PENDING_ACCOUNTING_REVIEW',
      },
      ...prev,
    ]);
    showNotification({ severity: 'info', title: 'Preview only', message: `Purchase order ${newPO.poNumber} was not persisted.` });
    addAuditLog(`Demo-only preview of Purchase Order ${newPO.poNumber}`);
    return true;
  };

  // Handle RFP Submit
  const handleSubmitRFP = async (newRFP: any): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await createRFP(newRFP);
        if (!saved) throw new Error('The API did not commit the RFP.');
        setRfpList((prev) => [saved, ...prev]);
        const refreshedApprovals = await getApprovals();
        if (Array.isArray(refreshedApprovals)) setApprovalsList(refreshedApprovals);
        showNotification({ severity: 'success', title: 'RFP committed', message: `RFP ${saved.rfpNo} committed to the Go API.` });
        addAuditLog(`Committed RFP ${saved.rfpNo} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'RFP was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    setRfpList((prev) => [newRFP, ...prev]);
    setApprovalsList((prev) => [
      {
        id: `app-rfp-${Date.now()}`,
        qrn: newRFP.rfpNo,
        type: 'Request for Payment',
        maker: newRFP.requestedBy || 'Bookkeeper',
        reviewerStatus: 'APPROVED',
        gmStatus: 'PENDING',
        boardStatus: 'PENDING',
        totalAmount: newRFP.amount,
        createdAt: new Date().toISOString(),
        ownerRole: 'General Manager',
        currentStage: 'PENDING_GM_APPROVAL',
      },
      ...prev,
    ]);
    showNotification({ severity: 'info', title: 'Preview only', message: `RFP voucher ${newRFP.rfpNo} was not persisted.` });
    addAuditLog(`Demo-only preview of Payment Voucher ${newRFP.rfpNo}`);
    return true;
  };

  // Handle Approval Action
  const handleApproveItem = async (id: string, stage: ApprovalStage): Promise<boolean> => {
    const target = approvalsList.find((item) => item.id === id);
    if (!target) return false;
    if (stage === 'board' && target.type === 'Sales Quotation') {
      showNotification({ severity: 'info', title: 'Approval routing', message: 'Sales Quotes do not have a board approval stage.' });
      return false;
    }
    if (!canApproveApprovalStage(viewAsRole, stage, target)) {
      showNotification({ severity: 'info', title: 'Access restricted', message: `Role [${viewAsRole}] cannot execute ${stage.toUpperCase()} approval.` });
      return false;
    }

    if (apiOnline) {
      try {
        const saved = await updateApproval(id, 'approve');
        if (!saved) throw new Error('The API did not commit the approval.');
        const [refreshedApprovals, refreshedPOs, refreshedRfps] = await Promise.all([
          getApprovals(),
          getPurchaseOrders(),
          getRFPs(),
        ]);
        if (Array.isArray(refreshedApprovals)) {
          setApprovalsList(refreshedApprovals);
        } else {
          setApprovalsList((prev) => prev.map((item) => (
            item.id === saved.id || item.qrn === saved.qrn ? saved : item
          )));
        }
        if (Array.isArray(refreshedPOs)) setPoList(refreshedPOs);
        if (Array.isArray(refreshedRfps)) setRfpList(refreshedRfps);
        showNotification({ severity: 'success', title: 'Approval committed', message: `${target.qrn} approved.` });
        addAuditLog(`Committed ${stage.toUpperCase()} approval for ${target.qrn} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Approval was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    const updatedApproval = {
      ...target,
      reviewerStatus: stage === 'reviewer' ? 'APPROVED' : target.reviewerStatus,
      gmStatus: stage === 'gm' ? 'APPROVED' : target.gmStatus,
      boardStatus: stage === 'board' ? 'APPROVED' : target.boardStatus,
    };
    setApprovalsList((prev) => prev.map((item) => (item.id === id ? updatedApproval : item)));

    if (target.type === 'Purchase Order') {
      const nextPoStatus =
        updatedApproval.reviewerStatus === 'PENDING'
          ? 'PENDING_ACCOUNTING'
          : updatedApproval.gmStatus === 'PENDING'
            ? 'PENDING_GM'
            : updatedApproval.boardStatus === 'PENDING'
              ? 'PENDING_BOARD'
              : 'APPROVED';
      setPoList((prev) =>
        prev.map((po) =>
          po.poNumber === target.qrn
            ? {
                ...po,
                accountingApproved: updatedApproval.reviewerStatus === 'APPROVED',
                gmApproved: updatedApproval.gmStatus === 'APPROVED',
                boardApproved: updatedApproval.boardStatus === 'APPROVED',
                status: nextPoStatus,
              }
            : po,
        ),
      );
    } else if (target.type === 'Request for Payment') {
      const nextRfpStatus =
        updatedApproval.gmStatus === 'PENDING'
          ? 'PENDING_GM'
          : updatedApproval.boardStatus === 'PENDING'
            ? 'PENDING_BOARD'
            : updatedApproval.boardStatus === 'APPROVED'
              ? 'APPROVED_BOARD'
              : 'APPROVED';
      setRfpList((prev) =>
        prev.map((rfp) => (rfp.rfpNo === target.qrn ? { ...rfp, status: nextRfpStatus } : rfp)),
      );
    }

    showNotification({ severity: 'info', title: 'Preview only', message: `${target.qrn} approval was not persisted because the API is offline.` });
    addAuditLog(`Demo-only preview of ${stage.toUpperCase()} approval for ${target.qrn}`);
    return true;
  };

  // Handle Rejection Action
  const handleRejectItem = async (id: string, stage: ApprovalStage): Promise<boolean> => {
    const target = approvalsList.find((item) => item.id === id);
    if (!target) return false;
    if (!canRejectApprovalStage(viewAsRole, stage, target)) {
      showNotification({ severity: 'info', title: 'Access restricted', message: `Role [${viewAsRole}] cannot reject at the ${stage.toUpperCase()} stage.` });
      return false;
    }

    if (apiOnline) {
      try {
        const saved = await updateApproval(id, 'reject');
        if (!saved) throw new Error('The API did not commit the rejection.');
        const [refreshedApprovals, refreshedPOs, refreshedRfps] = await Promise.all([
          getApprovals(),
          getPurchaseOrders(),
          getRFPs(),
        ]);
        if (Array.isArray(refreshedApprovals)) {
          setApprovalsList(refreshedApprovals);
        } else {
          setApprovalsList((prev) => prev.map((item) => (
            item.id === saved.id || item.qrn === saved.qrn ? saved : item
          )));
        }
        if (Array.isArray(refreshedPOs)) setPoList(refreshedPOs);
        if (Array.isArray(refreshedRfps)) setRfpList(refreshedRfps);
        showNotification({ severity: 'warning', title: 'Document rejected', message: `${target.qrn} was rejected.` });
        addAuditLog(`Rejected ${target.qrn} at ${stage.toUpperCase()} stage through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Rejection was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    setApprovalsList((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (stage === 'reviewer') return { ...item, reviewerStatus: 'REJECTED' };
        if (stage === 'gm') return { ...item, gmStatus: 'REJECTED' };
        return { ...item, boardStatus: 'REJECTED' };
      }),
    );
    if (target.type === 'Purchase Order') {
      setPoList((prev) => prev.map((po) => (po.poNumber === target.qrn ? { ...po, status: 'REJECTED' } : po)));
    } else if (target.type === 'Request for Payment') {
      setRfpList((prev) => prev.map((rfp) => (rfp.rfpNo === target.qrn ? { ...rfp, status: 'REJECTED' } : rfp)));
    } else if (target.type === 'Sales Quotation') {
      setQuotationsList((prev) => prev.map((q) => (q.qrn === target.qrn ? { ...q, status: 'REJECTED' } : q)));
    }

    showNotification({ severity: 'info', title: 'Preview only', message: `${target.qrn} rejection was not persisted because the API is offline.` });
    addAuditLog(`Demo-only preview of ${stage.toUpperCase()} rejection for ${target.qrn}`);
    return true;
  };

  const handleTriggerQboSync = async (qboId: string): Promise<boolean> => {
    if (apiOnline) {
      try {
        const saved = await syncQBOItem(qboId);
        if (!saved) throw new Error('The API did not commit the queue sync.');
        setQboQueue((prev) => prev.map((item) => (
          item.id === saved.id || item.docNumber === saved.docNumber ? saved : item
        )));
        showNotification({ severity: 'success', title: 'Queue item committed', message: `Queue item ${saved.docNumber || qboId} committed to the Go API.` });
        addAuditLog(`Committed QBO queue action for ${saved.docNumber || qboId} through the Go API`);
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Queue sync was not committed', message: error instanceof Error ? error.message : 'API error' });
        return false;
      }
    }

    setQboQueue((prev) =>
      prev.map((item) => {
        if (item.id === qboId) {
          return {
            ...item,
            syncStatus: 'SYNCED',
            qboRefId: `QBO-POST-${Math.floor(10000 + Math.random() * 90000)}`,
            lastAttempt: new Date().toLocaleString(),
          };
        }
        return item;
      })
    );
    showNotification({ severity: 'info', title: 'Preview only', message: `Queue item ${qboId} was not posted to QuickBooks.` });
    addAuditLog(`Demo-only preview of QBO queue action for ${qboId}`);
    return true;
  };

  // Open Export Modal Helper
  const handleOpenExportModal = (title: string, filename: string, data: object[], elementId?: string) => {
    setExportModalTitle(title);
    setExportModalFilename(filename);
    setExportModalData(data);
    setExportElementId(elementId);
    setIsExportModalOpen(true);
  };

  // Open Print Modal Helper
  const handleOpenPrintModal = (title: string, elementId: string, content: React.ReactNode) => {
    setPrintModalTitle(title);
    setPrintModalElementId(elementId);
    setPrintModalContent(content);
    setIsPrintModalOpen(true);
  };

  // Reset demo data through the Go API (Admin only) or restore the local preview when offline.
  const handleResetData = async (): Promise<boolean> => {
    if (apiOnline) {
      if (viewAsRole !== 'Admin') {
        showNotification({ severity: 'warning', title: 'Access restricted', message: 'Only the Admin role can reset demo data.' });
        return false;
      }
      try {
        const result = await resetDemo();
        if (!result) throw new Error('The API did not reset demo data.');
        resetDemoData();
        await hydrateFromApi();
        const totalRows = result.counts ? Object.values(result.counts as Record<string, number>).reduce((sum, count) => sum + Number(count || 0), 0) : 0;
        showNotification({ severity: 'success', title: 'Demo data reset', message: `The canonical synthetic dataset was restored (${totalRows} rows).` });
        return true;
      } catch (error) {
        showNotification({ severity: 'error', title: 'Demo data was not reset', message: error instanceof Error ? error.message : 'The API rejected the reset.' });
        return false;
      }
    }

    resetDemoData();
    setInventoryList(DEFAULT_INVENTORY);
    setReplenishmentList(DEFAULT_REPLENISHMENT_PLANNER);
    setRfqList(DEFAULT_RFQS);
    setQuotationsList(DEFAULT_QUOTATIONS);
    setApprovalsList(DEFAULT_APPROVALS);
    setSoaData({ rows: DEFAULT_SOA_ROWS });
    setCollectionsList(DEFAULT_COLLECTIONS);
    setPoList(DEFAULT_PO_LIST);
    setVendorInvoices(DEFAULT_VENDOR_INVOICES);
    setRfpList(DEFAULT_RFP_LIST);
    setQboQueue(DEFAULT_QBO_QUEUE);
    setAuditLogs(DEFAULT_AUDIT_LOGS);
    showNotification({ severity: 'success', title: 'Demo data restored', message: 'Demo data restored to default settings.' });
    addAuditLog('Restored system demo state to default seed data');
    return true;
  };

  const handleOpenOperationsExport = () => {
    handleOpenExportModal(
      'Operations summary',
      'accustandard_operations_summary',
      [{
        role: viewAsRole,
        generatedAt: new Date().toISOString(),
        pendingApprovals: roleScopedData.pendingApprovals.length,
        criticalStockItems: roleScopedData.criticalStock.length,
        activeRFQs: roleScopedData.activeRfqs.length,
        purchaseOrders: poList.length,
        qboQueueItems: roleScopedData.queuedQboItems.length,
      }],
    );
  };

  return (
    <div className="workspace-shell flex min-h-[100dvh] w-full flex-col bg-canvas font-sans text-ink antialiased">
      {/* Top Application Header Bar */}
      <Header
        viewAsRole={viewAsRole}
        connectionState={isHydrating ? 'loading' : apiOnline ? 'live' : 'offline'}
        onChangeRole={handleChangeRole}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateNew={() => setIsCommandPaletteOpen(true)}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenPWAInstall={() => setIsPwaInstallModalOpen(true)}
        onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
        onOpenExport={handleOpenOperationsExport}
        onOpenStartupImport={() => setIsStartupImportOpen(true)}
        onOpenQBOQueue={() => setIsQboQueueOpen(true)}
        onOpenProductManager={() => setIsProductManagerOpen(true)}
        qboQueueCount={roleScopedData.queuedQboItems.length}
      />

      {/* Polite live region for connection state transitions */}
      <div className="sr-only" role="status" aria-live="polite">
        {isHydrating
          ? 'Connecting to the operations API.'
          : apiOnline
            ? 'Live operations data connected.'
            : 'Offline demo mode. Changes stay local and are not persisted.'}
      </div>

      <NotificationCenter notifications={notifications} onDismiss={dismissNotification} />

      <div className="flex min-h-0 flex-1">
        <SideNav
          activeView={activeView}
          viewAsRole={viewAsRole}
          roleScopedData={roleScopedData}
          purchaseOrders={poList}
          pathname={pathname}
          onSelectView={(view) => navigateToView(view, 'push')}
        />

        {/* Feature Module Workspace Container */}
        <main
          id="main-content"
          aria-label="Enterprise Operations Workspace"
          aria-busy={isHydrating}
          className="min-w-0 flex-1 bg-canvas px-4 py-5 pb-24 lg:px-8 lg:py-[26px] lg:pb-10"
        >
          {!isHydrating && !apiOnline && (
            <AttentionBox
              tone="warning"
              role="status"
              className="workspace-status mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
            >
              <p className="text-sm font-medium text-ink">
                Offline demo mode. Changes stay local and are not persisted.
              </p>
              <span className="text-xs font-medium text-ink-muted">Local preview data</span>
            </AttentionBox>
          )}

          {activeView === 'overview' && (
            <ExecutiveOverview
              approvalsList={roleScopedData.pendingApprovals}
              allApprovals={approvalsList}
              poList={poList}
              rfpList={rfpList}
              quotationsList={quotationsList}
              vendorInvoices={vendorInvoices}
              roleScopedData={roleScopedData}
              viewAsRole={viewAsRole}
              pathname={pathname}
              onApproveItem={handleApproveItem}
              onRejectItem={handleRejectItem}
              onSelectView={(view) => navigateToView(view, 'push')}
              onOpenQBOQueue={() => setIsQboQueueOpen(true)}
            />
          )}

          {activeView === 'inventory' && (
            <InventoryControl
              inventoryList={inventoryList}
              replenishmentPlannerList={replenishmentList}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenAddStock={() => setIsAddStockOpen(true)}
              onOpenCreatePO={() => setIsCreatePOOpen(true)}
              onOpenProductManager={() => setIsProductManagerOpen(true)}
              onOpenScanner={() => setIsScannerOpen(true)}
            />
          )}

          {activeView === 'quotations' && (
            <QuotationGenerator
              rfqList={rfqList}
              quotationsList={quotationsList}
              onUpdateQuotationsList={setQuotationsList}
              onOpenPrintModal={handleOpenPrintModal}
              onOpenExportModal={handleOpenExportModal}
              onOpenCreateModal={() => setIsCreateQuotationOpen(true)}
              onSubmitForApproval={(qrn) => {
                setApprovalsList((prev) => [
                  {
                    id: `app-sq-${Date.now()}`,
                    qrn: qrn,
                    type: 'Sales Quotation',
                    maker: 'Sales Officer (Logged In)',
                    reviewerStatus: 'PENDING',
                    gmStatus: 'PENDING',
                    boardStatus: 'NOT_REQUIRED',
                    totalAmount: 48600.0,
                    createdAt: new Date().toISOString(),
                    ownerRole: 'Marketing',
                    currentStage: 'PENDING_MARKETING_REVIEW',
                  },
                  ...prev,
                ]);
                showNotification({ severity: 'info', title: 'Preview only', message: `Sales Quote ${qrn} approval was not persisted.` });
                addAuditLog(`Demo-only preview of Sales Quote ${qrn} approval routing`);
              }}
              onShowNotification={showNotification}
              onAddAuditLog={addAuditLog}
              onOpenClientRoiModal={(rfq) => {
                if (!rfq) {
                  showNotification({ severity: 'info', title: 'ROI preview unavailable', message: 'Select an RFQ record first.' });
                  return;
                }
                setSelectedRfqData(rfq);
                setIsClientRoiOpen(true);
              }}
              onOpenRfqPreviewModal={(rfq) => {
                if (!rfq) {
                  showNotification({ severity: 'info', title: 'RFQ preview unavailable', message: 'Select an RFQ record first.' });
                  return;
                }
                setSelectedRfqData(rfq);
                setIsRfqPreviewOpen(true);
              }}
              onOpenClientAcceptanceModal={(quote) => {
                if (!quote) {
                  showNotification({ severity: 'info', title: 'Client acceptance unavailable', message: 'Select a quotation record first.' });
                  return;
                }
                setSelectedPoData(null);
                setSelectedRfqData(quote);
                setIsClientAcceptanceOpen(true);
              }}
            />
          )}

          {activeView === 'soa' && (
            <StatementOfAccount
              soaRows={soaData.rows}
              dataState={dataState}
              onUpdateSoaRows={(newRows) => setSoaData({ rows: newRows })}
              collectionsList={collectionsList}
              onOpenPrintModal={handleOpenPrintModal}
              onOpenExportModal={handleOpenExportModal}
              onShowNotification={showNotification}
              onAddAuditLog={addAuditLog}
              onAllocateCollection={handleAllocateCollection}
              onAddSoaRow={handleAddSoaRow}
              onUpdateSoaRow={handleUpdateSoaRow}
              onDeleteSoaRow={handleDeleteSoaRow}
            />
          )}

          {(activeView === 'purchasing' || activeView === 'receiving') && (
            <PurchasingReceiving
              mode={activeView === 'receiving' ? 'receiving' : 'purchasing'}
              poList={poList}
              approvalsList={approvalsList}
              vendorInvoices={vendorInvoices}
              viewAsRole={viewAsRole}
              onOpenAddPO={() => setIsCreatePOOpen(true)}
              onOpenReceivingModal={(poId) => {
                setReceivingPoId(poId ?? null);
                setIsPOReceivingModalOpen(true);
              }}
              onOpenVendorInvoiceModal={(po) => {
                if (!po) {
                  showNotification({ severity: 'info', title: 'Vendor invoice unavailable', message: 'Select a purchase order first.' });
                  return;
                }
                setSelectedPoData(po);
                setIsVendorInvoiceOpen(true);
              }}
              onOpenThreeWayMatchModal={(po) => {
                if (!po) {
                  showNotification({ severity: 'info', title: '3-Way Match unavailable', message: 'Select a purchase order first.' });
                  return;
                }
                setSelectedPoData(po);
                setIsThreeWayMatchOpen(true);
              }}
              onApproveItem={handleApproveItem}
              onRejectItem={handleRejectItem}
            />
          )}

          {activeView === 'rfp' && (
            <RequestForPayment
              rfpList={rfpList}
              onOpenAddRFP={() => setIsAddRFPOpen(true)}
              onReleaseRFP={handleReleaseRFP}
              dataState={dataState}
            />
          )}

          {activeView === 'admin' && (
            <SystemAuditTrail
              auditLogs={auditLogs}
              viewAsRole={viewAsRole}
              onShowNotification={showNotification}
              onAddAuditLog={addAuditLog}
              onOpenStartupImportModal={() => setIsStartupImportOpen(true)}
              onResetDemoData={handleResetData}
            />
          )}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <CreateQuotationModal
        isOpen={isCreateQuotationOpen}
        onClose={() => setIsCreateQuotationOpen(false)}
        inventoryList={inventoryList}
        onSubmitQuotation={handleSubmitQuotation}
      />

      <CreatePOModal
        isOpen={isCreatePOOpen}
        onClose={() => setIsCreatePOOpen(false)}
        inventoryList={inventoryList}
        onSubmitPO={handleSubmitPO}
        existingPOs={poList}
      />

      <ReceivingReportModal
        isOpen={isPOReceivingModalOpen}
        onClose={() => {
          setIsPOReceivingModalOpen(false);
          setReceivingPoId(null);
        }}
        poList={poList}
        initialPoId={receivingPoId}
        onReceivePO={handleReceivePO}
      />

      <CreateRFPModal
        isOpen={isAddRFPOpen}
        onClose={() => setIsAddRFPOpen(false)}
        onSubmitRFP={handleSubmitRFP}
      />

      <AddStockModal
        isOpen={isAddStockOpen}
        onClose={() => setIsAddStockOpen(false)}
        onAddStockBatch={handleAddStock}
      />

      <QBOSyncQueueModal
        isOpen={isQboQueueOpen}
        onClose={() => setIsQboQueueOpen(false)}
        qboQueue={qboQueue}
        onTriggerSync={handleTriggerQboSync}
      />

      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={(sku) => {
          showNotification({ severity: 'info', title: 'Barcode scanned', message: `SKU ${sku} is ready in Inventory.` });
          addAuditLog(`Scanned Barcode SKU ${sku}`);
          setSearchQuery(sku);
          navigateToView('inventory');
        }}
        onOpenProductManager={() => setIsProductManagerOpen(true)}
      />

      <BarcodeProductManagerModal
        isOpen={isProductManagerOpen}
        onClose={() => setIsProductManagerOpen(false)}
        products={inventoryList as any}
        onAddProduct={(newProd) => {
          setInventoryList((prev) => [newProd as any, ...prev]);
          showNotification({ severity: 'info', title: 'Preview only', message: `Product SKU ${newProd.sku} was not persisted.` });
          addAuditLog(`Demo-only preview of product SKU registration: ${newProd.sku}`);
        }}
        onUpdateProduct={(updatedProd) => {
          setInventoryList((prev) => prev.map((p) => (p.id === updatedProd.id ? (updatedProd as any) : p)));
          showNotification({ severity: 'info', title: 'Preview only', message: `Product SKU ${updatedProd.sku} changes were not persisted.` });
          addAuditLog(`Demo-only preview of product SKU revision: ${updatedProd.sku}`);
        }}
        onDeleteProduct={(prodId) => {
          setInventoryList((prev) => prev.filter((p) => p.id !== prodId));
          showNotification({ severity: 'info', title: 'Preview only', message: 'Product SKU removal was not persisted.' });
          addAuditLog('Demo-only preview of product SKU removal');
        }}
      />

      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onOpen={() => setIsCommandPaletteOpen(true)}
        onSelectView={(view) => navigateToView(view, 'push')}
        viewAsRole={viewAsRole}
        roleScopedData={roleScopedData}
        purchaseOrders={poList}
      />

      <MobileNavDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        activeView={activeView}
        onSelectView={(view) => navigateToView(view, 'push')}
        viewAsRole={viewAsRole}
        onChangeRole={handleChangeRole}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenPWAInstall={() => setIsPwaInstallModalOpen(true)}
        onOpenExport={handleOpenOperationsExport}
        onOpenStartupImport={() => setIsStartupImportOpen(true)}
        onOpenQBOQueue={() => setIsQboQueueOpen(true)}
        onOpenProductManager={() => setIsProductManagerOpen(true)}
        onOpenCreateNew={() => setIsCommandPaletteOpen(true)}
        roleScopedData={roleScopedData}
        purchaseOrders={poList}
        pathname={pathname}
      />

      <BottomNav
        activeView={activeView}
        onSelectView={(view) => navigateToView(view, 'push')}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
        viewAsRole={viewAsRole}
        pathname={pathname}
      />

      <PWAInstallModal
        isOpen={isPwaInstallModalOpen}
        onClose={() => setIsPwaInstallModalOpen(false)}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title={exportModalTitle}
        filename={exportModalFilename}
        data={exportModalData}
        printableElementId={exportElementId}
      />

      <DocumentPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        title={printModalTitle}
        elementId={printModalElementId}
      >
        {printModalContent}
      </DocumentPrintModal>

      {/* Confirmed Developer Handoff Workflow Modals */}
      <ClientFormatROICalculatorModal
        isOpen={isClientRoiOpen}
        onClose={() => setIsClientRoiOpen(false)}
        rfqData={selectedRfqData}
        onSaveROI={async (roi) => {
          if (apiOnline) {
            try {
              const saved = await calculateROI({ ...roi, rfqNo: selectedRfqData?.rfqNo, rfqId: selectedRfqData?.id });
              if (!saved) throw new Error('The API did not persist the ROI calculation.');
              const payback = Number(saved.roiYears ?? roi.roiYears);
              showNotification({ severity: 'success', title: 'ROI calculation saved', message: `ROI ${saved.roiNo || roi.roiNo} linked to ${saved.rfqNo || selectedRfqData?.rfqNo}. Payback period: ${payback.toFixed(2)} years.` });
              addAuditLog(`Saved ROI ${saved.roiNo || roi.roiNo} for ${saved.rfqNo || selectedRfqData?.rfqNo} through the Go API`);
              const refreshedRfqs = await getRFQs();
              if (Array.isArray(refreshedRfqs)) setRfqList(refreshedRfqs);
              return true;
            } catch (error) {
              showNotification({ severity: 'error', title: 'ROI was not saved', message: error instanceof Error ? error.message : 'The API rejected the ROI calculation.' });
              return false;
            }
          }
          showNotification({ severity: 'info', title: 'Preview only', message: `Client-Format ROI calculation linked. Payback period: ${roi.roiYears.toFixed(2)} years.` });
          addAuditLog(`Saved Client-Format ROI calculation using the standard facility model (${roi.roiYears.toFixed(2)} yrs)`);
          return true;
        }}
      />

      <RFQDocumentPreviewModal
        isOpen={isRfqPreviewOpen}
        onClose={() => setIsRfqPreviewOpen(false)}
        rfqData={selectedRfqData}
      />

      <ClientAcceptanceModal
        isOpen={isClientAcceptanceOpen}
        onClose={() => setIsClientAcceptanceOpen(false)}
        quotationData={selectedRfqData}
        onConfirmAcceptance={handleConfirmAcceptance}
      />

      <VendorInvoiceModal
        isOpen={isVendorInvoiceOpen}
        onClose={() => setIsVendorInvoiceOpen(false)}
        poData={selectedPoData}
        onSaveInvoice={handleSaveVendorInvoice}
      />

      <ThreeWayMatchModal
        isOpen={isThreeWayMatchOpen}
        onClose={() => setIsThreeWayMatchOpen(false)}
        poData={selectedPoData}
        vendorInvoice={vendorInvoices.find((invoice) => invoice.poNumber === selectedPoData?.poNumber)}
        onConfirmVerification={handleConfirmThreeWayMatch}
      />

      <CollectionAllocationModal
        isOpen={isCollectionAllocationOpen}
        onClose={() => setIsCollectionAllocationOpen(false)}
        collectionData={collectionsList[0]}
        onConfirmAllocation={(alloc) => handleAllocateCollection(
          alloc.checkNo,
          'First Islands Commercial Bank (FICB)',
          Number(alloc.paymentAmount),
          alloc.allocations.map((item: any) => ({
            invoiceNo: item.salesInvoiceNo,
            amount: Number(item.allocatedAmount),
          }))
        )}
      />

      <StartupImportModal
        isOpen={isStartupImportOpen}
        onClose={() => setIsStartupImportOpen(false)}
      />
    </div>
  );
}
