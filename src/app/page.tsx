'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { AccustandardLogo } from '@/components/brand/AccustandardLogo';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DemoNotice } from '@/components/common/DemoNotice';
import { NotificationCenter, useNotificationQueue } from '@/components/common/NotificationCenter';
import { StartupImportModal } from '@/components/features/admin/StartupImportModal';
import { SystemAuditTrail } from '@/components/features/admin/SystemAuditTrail';
import { InventoryControl, type ReorderRequest } from '@/components/features/inventory/InventoryControl';
import { ExecutiveOverview } from '@/components/features/overview/ExecutiveOverview';
import { PurchasingReceiving } from '@/components/features/purchasing/PurchasingReceiving';
import { ThreeWayMatchModal } from '@/components/features/purchasing/ThreeWayMatchModal';
import { VendorInvoiceModal } from '@/components/features/purchasing/VendorInvoiceModal';
import { ClientAcceptanceModal } from '@/components/features/quotations/ClientAcceptanceModal';
import { QuotationGenerator } from '@/components/features/quotations/QuotationGenerator';
import { RequestForPayment } from '@/components/features/rfp/RequestForPayment';
import { ClientFormatROICalculatorModal } from '@/components/features/roi/ClientFormatROICalculatorModal';
import { StatementOfAccount } from '@/components/features/soa/StatementOfAccount';
import { Header } from '@/components/layout/Header';
import { SideNav } from '@/components/layout/SideNav';
import { AddStockModal } from '@/components/modals/AddStockModal';
import { BarcodeProductManagerModal } from '@/components/modals/BarcodeProductManagerModal';
import { CreatePOModal } from '@/components/modals/CreatePOModal';
import { CreateQuotationModal } from '@/components/modals/CreateQuotationModal';
import { CreateRFPModal } from '@/components/modals/CreateRFPModal';
import { DocumentPrintModal } from '@/components/modals/DocumentPrintModal';
import { ExportModal } from '@/components/modals/ExportModal';
import { PWAInstallModal } from '@/components/modals/PWAInstallModal';
import { QBOSyncQueueModal } from '@/components/modals/QBOSyncQueueModal';
import { ReceivingReportModal } from '@/components/modals/ReceivingReportModal';
import { BottomNav } from '@/components/navigation/BottomNav';
import { CommandPaletteModal, type SearchEntry } from '@/components/navigation/CommandPaletteModal';
import { MobileNavDrawer } from '@/components/navigation/MobileNavDrawer';
import { BarcodeScannerModal } from '@/components/scanner/BarcodeScannerModal';
import { setDemoRole } from '@/lib/api';
import { focusPageTitle } from '@/lib/focus';
import {
  canAccessView,
  findFilters,
  getFirstAllowedView,
  getVisibleNavItems,
  getViewHref,
  getViewTitle,
  resolveViewFromParam,
  type AppView,
  type ViewFilters,
} from '@/lib/navigation';
import { canAddStock, canWriteQuotations, DEFAULT_ROLE, ROLE_OPTIONS, selectRoleScopedDashboardData, type Role } from '@/lib/permissions';
import { useWorkspace } from '@/lib/useWorkspace';

type DialogName =
  | 'acceptance' | 'barcodes' | 'export' | 'importCheck' | 'install' | 'menu' | 'match' | 'payment' | 'print'
  | 'purchaseOrder' | 'qbo' | 'quotation' | 'receiving' | 'reset' | 'roi' | 'scanner' | 'search' | 'stock' | 'vendorInvoice';

interface ExportRequest {
  title: string;
  filename: string;
  data: object[];
}

interface PrintRequest {
  title: string;
  elementId: string;
  content: React.ReactNode;
}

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
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const [role, setRole] = useState<Role>(DEFAULT_ROLE);
  const { notifications, notify, dismiss } = useNotificationQueue();
  const workspace = useWorkspace(role, notify);
  const { records, connection, demoStatus } = workspace;
  const isLive = connection === 'live';
  const isLoading = connection === 'loading';
  const shownAddressRef = useRef<string | null>(null);
  const [hasMoved, setHasMoved] = useState(false);
  // A new count remounts the screen, so it reads its filters from the new address.
  const [visit, setVisit] = useState(0);

  const viewParam = searchParams.get('view');
  const requestedView = resolveViewFromParam(viewParam);
  const activeView: AppView = requestedView && canAccessView(role, requestedView) ? requestedView : getFirstAllowedView(role);

  const [dialog, setDialog] = useState<DialogName | null>(null);
  // Kept after closing, because a dialog still shows its content while it fades out.
  const [record, setRecord] = useState<any>(null);
  const [reorder, setReorder] = useState<ReorderRequest | null>(null);
  const [exportRequest, setExportRequest] = useState<ExportRequest>({ title: '', filename: '', data: [] });
  const [printRequest, setPrintRequest] = useState<PrintRequest>({ title: '', elementId: '', content: null });

  const open = (name: DialogName, selected: any = null) => {
    setRecord(selected);
    setDialog(name);
  };
  const close = useCallback(() => setDialog(null), []);

  useEffect(() => {
    if (requestedView !== activeView || viewParam === 'overview') {
      window.history.replaceState(null, '', getViewHref(activeView, pathname));
    }
  }, [activeView, pathname, requestedView, viewParam]);

  useEffect(() => {
    onScreenTitleChange(getViewTitle(activeView));
  }, [activeView, onScreenTitleChange]);

  useEffect(() => {
    const handlePopState = () => {
      setHasMoved(true);
      const nextView = resolveViewFromParam(new URLSearchParams(window.location.search).get('view'));
      if (nextView === activeView) setVisit((count) => count + 1);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeView]);

  // Every screen after the first one starts at its title, however the person got there.
  useEffect(() => {
    const address = `${activeView}-${visit}`;
    if (shownAddressRef.current !== null && shownAddressRef.current !== address) {
      window.requestAnimationFrame(() => focusPageTitle());
    }
    shownAddressRef.current = address;
  }, [activeView, visit]);

  const roleScopedData = useMemo(
    () =>
      selectRoleScopedDashboardData({
        role,
        approvals: records.approvals,
        inventory: records.inventory,
        rfqs: records.rfqs,
        quotations: records.quotations,
        purchaseOrders: records.purchaseOrders,
        soaRows: records.soaRows,
        qboQueue: records.qboQueue,
      }),
    [records, role],
  );

  const roleName = ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;

  const goTo = useCallback(
    (view: AppView, filters?: ViewFilters) => {
      if (!canAccessView(role, view)) {
        notify({ severity: 'warning', title: 'You cannot open this screen', message: `${roleName} has no access to ${getViewTitle(view)}.` });
        return;
      }
      const href = getViewHref(view, pathname, filters);
      if (href === `${pathname}${window.location.search}`) return;
      setHasMoved(true);
      if (view === activeView) setVisit((count) => count + 1);
      window.history.pushState(null, '', href);
    },
    [activeView, notify, pathname, role, roleName],
  );

  const changeRole = (nextRole: Role) => {
    setDemoRole(nextRole);
    setRole(nextRole);
    if (!canAccessView(nextRole, activeView)) {
      window.history.replaceState(null, '', getViewHref(getFirstAllowedView(nextRole), pathname));
    }
  };

  /** Shows one product in Inventory. Returns what went wrong, or null. */
  const findProduct = (code: string): string | null => {
    const text = code.trim().toLowerCase();
    const product = records.inventory.find((lot) => [lot.barcode, lot.sku].some((value) => String(value ?? '').toLowerCase() === text));
    if (!product) return `${code} is not in the product list.`;
    if (!canAccessView(role, 'inventory')) return `${product.description} (${product.sku}). ${roleName} has no access to Inventory.`;
    close();
    goTo('inventory', { q: product.sku });
    return null;
  };

  const openExport = (title: string, filename: string, data: object[]) => {
    setExportRequest({ title, filename, data });
    setDialog('export');
  };

  const openPrint = (title: string, elementId: string, content: React.ReactNode) => {
    setPrintRequest({ title, elementId, content });
    setDialog('print');
  };

  const openPurchaseOrder = (request: ReorderRequest | null) => {
    setReorder(request);
    setDialog('purchaseOrder');
  };

  const exportSummary = () =>
    openExport('Operations summary', 'accustandard_operations_summary', [
      {
        role: roleName,
        createdAt: new Date().toISOString(),
        approvalsWaiting: roleScopedData.pendingApprovals.length,
        productsLowOnStock: roleScopedData.criticalStock.length,
        openClientRequests: roleScopedData.activeRfqs.length,
        purchaseOrders: records.purchaseOrders.length,
        documentsToExport: roleScopedData.queuedQboItems.length,
      },
    ]);

  const findRecord = (view: AppView, number: string, detail: string): SearchEntry => ({
    id: `${view}-${number}`,
    title: number,
    detail,
    group: 'Records',
    onSelect: () => goTo(view, findFilters(view, number)),
  });

  const products = records.inventory.filter((lot, index) => records.inventory.findIndex((item) => item.sku === lot.sku) === index);
  const searchEntries: SearchEntry[] = [
    ...[
      { title: 'Quotation', detail: 'Offer for a hospital or laboratory', isAllowed: canWriteQuotations(role), dialog: () => open('quotation') },
      { title: 'Purchase order', detail: 'Order stock from a vendor', isAllowed: canAccessView(role, 'purchasing'), dialog: () => openPurchaseOrder(null) },
      { title: 'Payment request', detail: 'Ask for approval to pay', isAllowed: canAccessView(role, 'rfp'), dialog: () => open('payment') },
      { title: 'Stock lot', detail: 'Add a lot of a product you carry', isAllowed: canAddStock(role), dialog: () => open('stock') },
    ]
      .filter((item) => item.isAllowed)
      .map((item): SearchEntry => ({ id: `create-${item.title}`, title: item.title, detail: item.detail, group: 'Create', keywords: 'new add create', onSelect: item.dialog })),
    ...getVisibleNavItems(role, roleScopedData, records.purchaseOrders).map(
      (item): SearchEntry => ({
        id: `screen-${item.view}`,
        title: item.label,
        detail: item.spokenCount ?? '',
        group: 'Screens',
        keywords: item.keywords.join(' '),
        onSelect: () => goTo(item.view),
      }),
    ),
    ...(canAccessView(role, 'inventory') ? products.map((lot) => findRecord('inventory', lot.sku, lot.description)) : []),
    ...(canAccessView(role, 'quotations')
      ? [
          ...records.quotations.map((quote) => findRecord('quotations', quote.qrn, `Quotation, ${quote.clientFacility}`)),
          ...records.rfqs.map((rfq) => findRecord('quotations', rfq.rfqNo, `Client request, ${rfq.customerName}`)),
        ]
      : []),
    ...(canAccessView(role, 'purchasing') ? records.purchaseOrders.map((po) => findRecord('purchasing', po.poNumber, `Purchase order, ${po.vendorName}`)) : []),
    ...(canAccessView(role, 'rfp') ? records.rfps.map((rfp) => findRecord('rfp', rfp.rfpNo, `Payment request, ${rfp.payee}`)) : []),
    ...(canAccessView(role, 'soa') ? records.soaRows.map((row) => findRecord('soa', row.salesInvoiceNo, `Invoice, ${row.clientName}`)) : []),
  ];

  const menuActions = {
    onChangeRole: changeRole,
    onOpenCommandPalette: () => open('search'),
    onOpenCreateNew: () => open('search', 'create'),
    onOpenScanner: () => open('scanner'),
    onOpenPWAInstall: () => open('install'),
    onOpenExport: exportSummary,
    onOpenStartupImport: () => open('importCheck'),
    onOpenQBOQueue: () => open('qbo'),
    onOpenProductManager: () => open('barcodes'),
    onOpenReset: () => open('reset'),
  };

  return (
    <div className="workspace-shell flex min-h-[100dvh] w-full flex-col bg-ground font-sans text-ink antialiased">
      <div className="sr-only" role="status" aria-live="polite">
        {isLoading ? 'Connecting to the server.' : isLive ? 'Connected to the server.' : 'The server is not connected. You see sample data.'}
      </div>

      <NotificationCenter notifications={notifications} onDismiss={dismiss} />

      <div className="flex min-h-0 flex-1">
        <SideNav
          activeView={activeView}
          viewAsRole={role}
          roleScopedData={roleScopedData}
          purchaseOrders={records.purchaseOrders}
          pathname={pathname}
          onSelectView={goTo}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            viewAsRole={role}
            connectionState={connection}
            onOpenMobileDrawer={() => open('menu')}
            qboQueueCount={roleScopedData.queuedQboItems.length}
            {...menuActions}
          />

          <main
            id="main-content"
            aria-label={getViewTitle(activeView)}
            aria-busy={isLoading}
            className="min-w-0 flex-1 px-4 pb-28 pt-6 lg:px-8 lg:pb-12 lg:pt-3"
          >
            {connection === 'offline' && (
              <p className="lh-panel mb-6 px-5 py-3 text-sm text-ink">
                <strong className="font-semibold">Sample data.</strong> The server is not connected, so your changes stay in this browser until you reload.
              </p>
            )}

            {isLive && demoStatus && (demoStatus.changed || activeView === 'overview') && (
              <DemoNotice status={demoStatus} onReset={() => open('reset')} />
            )}

            <div key={`${activeView}-${visit}`} className="lh-view" data-moved={hasMoved}>
              {activeView === 'overview' && (
                <ExecutiveOverview
                  approvalsList={roleScopedData.pendingApprovals}
                  allApprovals={records.approvals}
                  poList={records.purchaseOrders}
                  rfpList={records.rfps}
                  quotationsList={records.quotations}
                  vendorInvoices={records.vendorInvoices}
                  inventoryList={records.inventory}
                  roleScopedData={roleScopedData}
                  viewAsRole={role}
                  pathname={pathname}
                  onApproveItem={workspace.approve}
                  onRejectItem={workspace.reject}
                  onSelectView={goTo}
                  onOpenQBOQueue={() => open('qbo')}
                />
              )}

              {activeView === 'inventory' && (
                <InventoryControl
                  inventoryList={records.inventory}
                  replenishmentPlannerList={records.replenishment}
                  viewAsRole={role}
                  onOpenAddStock={() => open('stock')}
                  onOrder={openPurchaseOrder}
                  onOpenProductManager={() => open('barcodes')}
                  onOpenScanner={() => open('scanner')}
                />
              )}

              {activeView === 'quotations' && (
                <QuotationGenerator
                  rfqList={records.rfqs}
                  inventoryList={records.inventory}
                  quotationsList={records.quotations}
                  approvalsList={records.approvals}
                  viewAsRole={role}
                  onOpenPrintModal={openPrint}
                  onOpenCreateModal={(rfq) => open('quotation', rfq ?? null)}
                  onSubmitForApproval={workspace.submitQuotation}
                  onOpenClientRoiModal={(rfq) => open('roi', rfq)}
                  onOpenClientAcceptanceModal={(quote) => open('acceptance', quote)}
                />
              )}

              {activeView === 'soa' && (
                <StatementOfAccount
                  soaRows={records.soaRows}
                  isLoading={isLoading}
                  viewAsRole={role}
                  onOpenPrintModal={openPrint}
                  onOpenExportModal={openExport}
                  onAllocateCollection={workspace.allocateCheck}
                  onSaveInvoice={workspace.saveInvoice}
                  onDeleteInvoice={workspace.deleteInvoice}
                />
              )}

              {(activeView === 'purchasing' || activeView === 'receiving') && (
                <PurchasingReceiving
                  mode={activeView}
                  poList={records.purchaseOrders}
                  approvalsList={records.approvals}
                  vendorInvoices={records.vendorInvoices}
                  viewAsRole={role}
                  onOpenAddPO={() => openPurchaseOrder(null)}
                  onOpenReceivingModal={(poId) => open('receiving', poId ?? null)}
                  onOpenVendorInvoiceModal={(order) => open('vendorInvoice', order)}
                  onOpenThreeWayMatchModal={(order) => open('match', order)}
                  onApproveItem={workspace.approve}
                  onRejectItem={workspace.reject}
                />
              )}

              {activeView === 'rfp' && (
                <RequestForPayment
                  rfpList={records.rfps}
                  approvalsList={records.approvals}
                  viewAsRole={role}
                  onOpenAddRFP={() => open('payment')}
                  onReleaseRFP={workspace.releasePayment}
                />
              )}

              {activeView === 'admin' && (
                <SystemAuditTrail
                  auditLogs={records.auditLogs}
                  viewAsRole={role}
                  onSaveUser={workspace.saveUser}
                  onOpenStartupImportModal={() => open('importCheck')}
                  onOpenReset={() => open('reset')}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      <BottomNav
        activeView={activeView}
        onSelectView={goTo}
        onOpenScanner={() => open('scanner')}
        onOpenMobileDrawer={() => open('menu')}
        viewAsRole={role}
        pathname={pathname}
      />

      <MobileNavDrawer
        isOpen={dialog === 'menu'}
        onClose={() => setDialog((current) => (current === 'menu' ? null : current))}
        activeView={activeView}
        onSelectView={goTo}
        viewAsRole={role}
        roleScopedData={roleScopedData}
        purchaseOrders={records.purchaseOrders}
        pathname={pathname}
        {...menuActions}
      />

      <CommandPaletteModal
        isOpen={dialog === 'search'}
        onClose={() => setDialog((current) => (current === 'search' ? null : current))}
        onOpen={() => open('search')}
        mode={record === 'create' ? 'create' : 'search'}
        entries={searchEntries}
      />

      <CreateQuotationModal
        isOpen={dialog === 'quotation'}
        onClose={close}
        rfq={record}
        inventoryList={records.inventory}
        quotationsList={records.quotations}
        onSubmitQuotation={workspace.createQuotation}
      />
      <ClientFormatROICalculatorModal isOpen={dialog === 'roi'} onClose={close} rfq={record} onSaveROI={workspace.saveRoi} />
      <ClientAcceptanceModal isOpen={dialog === 'acceptance'} onClose={close} quotation={record} onConfirmAcceptance={workspace.acceptQuotation} />

      <CreatePOModal
        isOpen={dialog === 'purchaseOrder'}
        onClose={close}
        request={reorder}
        inventoryList={records.inventory}
        existingPOs={records.purchaseOrders}
        onSubmitPO={workspace.createPurchaseOrder}
      />
      <ReceivingReportModal
        isOpen={dialog === 'receiving'}
        onClose={close}
        poList={records.purchaseOrders}
        initialPoId={typeof record === 'string' ? record : null}
        onReceivePO={workspace.receiveOrder}
      />
      <VendorInvoiceModal isOpen={dialog === 'vendorInvoice'} onClose={close} purchaseOrder={record} onSaveInvoice={workspace.saveVendorInvoice} />
      <ThreeWayMatchModal
        isOpen={dialog === 'match'}
        onClose={close}
        purchaseOrder={record}
        vendorInvoice={records.vendorInvoices.find((invoice) => invoice.poNumber === record?.poNumber)}
        onConfirmMatch={workspace.confirmMatch}
        onCorrectInvoice={() => open('vendorInvoice', record)}
      />
      <CreateRFPModal isOpen={dialog === 'payment'} onClose={close} rfpList={records.rfps} onSubmitRFP={workspace.createPaymentRequest} />

      <AddStockModal isOpen={dialog === 'stock'} onClose={close} inventoryList={records.inventory} onAddStockBatch={workspace.addStock} />
      <BarcodeScannerModal isOpen={dialog === 'scanner'} onClose={close} onScan={findProduct} />
      <BarcodeProductManagerModal
        isOpen={dialog === 'barcodes'}
        onClose={close}
        products={records.inventory}
        canEdit={connection === 'offline'}
        onSaveBarcode={workspace.saveBarcode}
        onFindInInventory={findProduct}
      />

      <QBOSyncQueueModal isOpen={dialog === 'qbo'} onClose={close} qboQueue={records.qboQueue} onMarkExported={workspace.markExported} />
      <StartupImportModal isOpen={dialog === 'importCheck'} onClose={close} knownSkus={records.inventory.map((lot) => String(lot.sku))} />
      <ExportModal isOpen={dialog === 'export'} onClose={close} {...exportRequest} />
      <DocumentPrintModal isOpen={dialog === 'print'} onClose={close} title={printRequest.title} elementId={printRequest.elementId}>
        {printRequest.content}
      </DocumentPrintModal>
      <PWAInstallModal isOpen={dialog === 'install'} onClose={close} />
      <ConfirmDialog
        isOpen={dialog === 'reset'}
        onClose={close}
        title="Reset sample data?"
        intro={`Every record goes back to the original sample data.${isLive ? ' This also removes the changes of other visitors.' : ''}`}
        confirmLabel="Reset sample data"
        onConfirm={async () => {
          const wasReset = await workspace.resetSampleData();
          // Opens the screen again, so lists and forms do not keep removed records.
          if (wasReset) setVisit((count) => count + 1);
          return wasReset;
        }}
      />
    </div>
  );
}
