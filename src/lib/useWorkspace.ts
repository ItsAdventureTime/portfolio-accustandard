'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { NotificationInput } from '@/components/common/NotificationCenter';
import type { DemoUser } from '@/components/features/admin/SystemAuditTrail';
import type { CheckAllocation, InvoiceEntry } from '@/components/features/soa/StatementOfAccount';
import { quotationTotal } from '@/components/documents/PrintedDocuments';
import * as api from '@/lib/api';
import {
  CENTRAL_DEPOT,
  DEFAULT_APPROVALS,
  DEFAULT_AUDIT_LOGS,
  DEFAULT_INVENTORY,
  DEFAULT_PO_LIST,
  DEFAULT_QBO_QUEUE,
  DEFAULT_QUOTATIONS,
  DEFAULT_REPLENISHMENT_PLANNER,
  DEFAULT_RFP_LIST,
  DEFAULT_RFQS,
  DEFAULT_SOA_ROWS,
  DEFAULT_VENDOR_INVOICES,
} from '@/lib/demoData';
import {
  canApproveApprovalStage,
  canRejectApprovalStage,
  canSubmitQuotations,
  ROLE_OPTIONS,
  type ApprovalStage,
  type Role,
} from '@/lib/permissions';
import { formatPeso } from '@/lib/workflow';

export type ConnectionState = 'loading' | 'live' | 'offline';

const LOADERS = {
  inventory: api.getInventory,
  replenishment: api.getReplenishment,
  rfqs: api.getRFQs,
  quotations: api.getQuotations,
  vendorInvoices: api.getVendorInvoices,
  approvals: api.getApprovals,
  soaRows: api.getSOA,
  purchaseOrders: api.getPurchaseOrders,
  rfps: api.getRFPs,
  qboQueue: api.getQBOQueue,
  auditLogs: api.getAuditLogs,
};

type ListName = keyof typeof LOADERS;
export type WorkspaceRecords = Record<ListName, any[]>;

const SAMPLE_RECORDS: WorkspaceRecords = {
  inventory: DEFAULT_INVENTORY,
  replenishment: DEFAULT_REPLENISHMENT_PLANNER,
  rfqs: DEFAULT_RFQS,
  quotations: DEFAULT_QUOTATIONS,
  vendorInvoices: DEFAULT_VENDOR_INVOICES,
  approvals: DEFAULT_APPROVALS,
  soaRows: DEFAULT_SOA_ROWS,
  purchaseOrders: DEFAULT_PO_LIST,
  rfps: DEFAULT_RFP_LIST,
  qboQueue: DEFAULT_QBO_QUEUE,
  auditLogs: DEFAULT_AUDIT_LOGS,
};

const LIST_NAMES = Object.keys(LOADERS) as ListName[];
const CONNECT_TIMEOUT_MS = 4000;
/** The server checks once a minute, so the app looks a little later than the announced time. */
const RESET_CHECK_DELAY_MS = 75_000;
const NO_ANSWER = 'The server did not answer. Check your connection and try again.';
const roundMoney = (value: number) => Math.round(value * 100) / 100;

const describeError = (error: unknown) => {
  const message = error instanceof Error ? error.message : NO_ANSWER;
  // Control codes such as OPEN_PO_CONTROL belong in the log, not in a message to staff.
  const text = message.replace(/^[A-Z_]+:\s*/, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

interface SaveOptions {
  /** Sends the change to the server. */
  live: () => Promise<any>;
  /** Makes the same change in the browser when the server is not connected. */
  offline: () => void;
  refresh: readonly ListName[];
  title: string;
  message: string;
  failure: string;
  log: string;
}

export function useWorkspace(role: Role, notify: (input: NotificationInput) => void) {
  const [records, setRecords] = useState<WorkspaceRecords>(SAMPLE_RECORDS);
  const [connection, setConnection] = useState<ConnectionState>('loading');
  const [demoStatus, setDemoStatus] = useState<api.DemoStatus | null>(null);
  const sequenceRef = useRef(0);
  const isLive = connection === 'live';

  const change = useCallback((name: ListName, update: (rows: any[]) => any[]) => {
    setRecords((current) => ({ ...current, [name]: update(current[name]) }));
  }, []);

  const localId = (prefix: string) => {
    sequenceRef.current += 1;
    return `${prefix}-${Date.now()}-${sequenceRef.current}`;
  };

  const addLog = (action: string, user: string = role) =>
    change('auditLogs', (rows) => [{ id: localId('log'), time: new Date().toISOString(), user, action }, ...rows]);

  const connect = useCallback(async () => {
    setConnection('loading');
    const answer = await Promise.race([
      Promise.all([api.getReadiness(), ...LIST_NAMES.map((name) => LOADERS[name]())]),
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), CONNECT_TIMEOUT_MS);
      }),
    ]);
    const [readiness, ...lists] = answer ?? [];
    if (readiness?.status !== 'ready') {
      setRecords(SAMPLE_RECORDS);
      setDemoStatus(null);
      setConnection('offline');
      return;
    }
    // Never mix sample records with real ones: a list that failed to load stays empty.
    setRecords(Object.fromEntries(LIST_NAMES.map((name, index) => [name, Array.isArray(lists[index]) ? lists[index] : []])) as WorkspaceRecords);
    setConnection('live');
    setDemoStatus(await api.getDemoStatus());
    if (lists.some((list) => !Array.isArray(list))) {
      notify({ severity: 'warning', title: 'Some records did not load', message: 'Reload the page to try again.' });
    }
  }, [notify]);

  useEffect(() => {
    void connect();
  }, [connect]);

  const refreshLists = useCallback(async (names: readonly ListName[]) => {
    const lists = await Promise.all(names.map((name) => LOADERS[name]()));
    lists.forEach((list, index) => {
      if (Array.isArray(list)) change(names[index], () => list);
    });
  }, [change]);

  // Shows the original records again after the server has reset them.
  useEffect(() => {
    if (!demoStatus?.resetsAt) return undefined;
    const wait = Math.max(new Date(demoStatus.resetsAt).getTime() - Date.now(), 0) + RESET_CHECK_DELAY_MS;
    const timer = setTimeout(async () => {
      const next = await api.getDemoStatus();
      // Without an answer, a copy of the old status starts the wait again.
      setDemoStatus(next ?? { ...demoStatus });
      if (!next || next.changed) return;
      await refreshLists(LIST_NAMES);
      notify({ severity: 'info', title: 'Sample data reset', message: 'Nobody changed anything for a while, so every record is back to the original sample data.' });
    }, wait);
    return () => clearTimeout(timer);
  }, [demoStatus, notify, refreshLists]);

  const save = async ({ live, offline, refresh, title, message, failure, log }: SaveOptions): Promise<boolean> => {
    if (connection === 'loading') {
      notify({ severity: 'warning', title: 'Still connecting', message: 'Nothing was saved yet. Try again in a moment.' });
      return false;
    }
    if (isLive) {
      try {
        if (!(await live())) throw new Error(NO_ANSWER);
      } catch (error) {
        notify({ severity: 'error', title: failure, message: describeError(error) });
        return false;
      }
      const [status] = await Promise.all([api.getDemoStatus(), refreshLists([...refresh, 'auditLogs'])]);
      if (status) setDemoStatus(status);
    } else {
      offline();
      addLog(log);
    }
    notify({ severity: 'success', title, message });
    return true;
  };

  const newApproval = (values: object) => ({
    id: localId('approval'),
    reviewerStatus: 'PENDING',
    gmStatus: 'PENDING',
    boardStatus: 'PENDING',
    createdAt: new Date().toISOString(),
    ...values,
  });

  const createQuotation = (quote: any) =>
    save({
      live: () => api.createQuotation(quote),
      offline: () => change('quotations', (rows) => [{ ...quote, id: localId('quotation'), status: 'DRAFT', isFulfillmentAllowed: false }, ...rows]),
      refresh: ['quotations'],
      title: 'Draft saved',
      message: canSubmitQuotations(role) ? `${quote.qrn} is ready to submit for approval.` : `A sales officer can now submit ${quote.qrn} for approval.`,
      failure: 'The quotation was not saved',
      log: `Created quotation ${quote.qrn}`,
    });

  const submitQuotation = (quote: any) =>
    save({
      live: () => api.submitQuotation(String(quote.id)),
      offline: () => {
        change('quotations', (rows) => rows.map((row) => (row.id === quote.id ? { ...row, status: 'PENDING_APPROVAL' } : row)));
        change('approvals', (rows) => [newApproval({ qrn: quote.qrn, type: 'Sales Quotation', maker: role, boardStatus: 'NOT_REQUIRED', totalAmount: quotationTotal(quote) }), ...rows]);
      },
      refresh: ['quotations', 'approvals'],
      title: 'Sent for approval',
      message: `Marketing reviews ${quote.qrn} first.`,
      failure: 'The quotation was not sent',
      log: `Submitted quotation ${quote.qrn} for approval`,
    });

  const acceptQuotation = (evidence: any) => {
    const qrn = records.quotations.find((row) => row.id === evidence.quotationId)?.qrn ?? 'the quotation';
    return save({
      live: () =>
        api.acceptQuotation(String(evidence.quotationId), {
          clientApprover: evidence.clientApprover,
          fileName: evidence.fileName,
          approvalDate: evidence.approvalDate,
          clientPONumber: evidence.clientPONumber,
        }),
      offline: () =>
        change('quotations', (rows) =>
          rows.map((row) =>
            row.id === evidence.quotationId
              ? {
                  ...row,
                  status: 'CLIENT_APPROVED',
                  clientApprovalEvidence: evidence.fileName,
                  clientApprovalDate: evidence.approvalDate,
                  clientPoReference: evidence.clientPONumber,
                  isFulfillmentAllowed: true,
                }
              : row,
          ),
        ),
      refresh: ['quotations'],
      title: 'Acceptance recorded',
      message: `${qrn} can now be delivered.`,
      failure: 'The acceptance was not recorded',
      log: `Recorded client acceptance of ${qrn}`,
    });
  };

  const saveRoi = ({ years, ...input }: any) =>
    save({
      live: () => api.calculateROI(input),
      offline: () => change('rfqs', (rows) => rows.map((row) => (row.id === input.rfqId ? { ...row, marketingRoiStatus: 'ROI_COMPLETED' } : row))),
      refresh: ['rfqs'],
      title: 'ROI saved',
      message: years === null ? `${input.rfqNo} does not earn back the investment at these prices.` : `${input.rfqNo} earns back the investment in ${years.toFixed(2)} years.`,
      failure: 'The ROI was not saved',
      log: `Saved the ROI for ${input.rfqNo}`,
    });

  const createPurchaseOrder = (order: any) => {
    // The server orders only what open orders do not cover, so the sample data does the same.
    const openQuantity = records.purchaseOrders
      .filter((po) => po.sku === order.sku && !['CLOSED', 'CANCELLED', 'VERIFIED_3WAY', 'REJECTED'].includes(po.status))
      .reduce((sum, po) => sum + Math.max(0, Number(po.poQty) - Number(po.rrQtyReceived || 0)), 0);
    const quantity = order.isShortageException ? order.poQty - openQuantity : order.poQty;
    const totalAmount = roundMoney((order.totalAmount * quantity) / order.poQty);
    return save({
      live: () => api.createPurchaseOrder(order),
      offline: () => {
        change('purchaseOrders', (rows) => [{ ...order, poQty: quantity, totalAmount, id: localId('po'), createdAt: new Date().toISOString() }, ...rows]);
        change('approvals', (rows) => [newApproval({ qrn: order.poNumber, type: 'Purchase Order', maker: 'Purchasing Officer', totalAmount }), ...rows]);
      },
      refresh: ['purchaseOrders', 'approvals'],
      title: 'Purchase order sent for approval',
      message: `Accounting reviews ${order.poNumber} first.`,
      failure: 'The purchase order was not saved',
      log: `Created purchase order ${order.poNumber}`,
    });
  };

  const receiveOrder = async (poId: string, quantity: number, details: { batchNumber: string; serialNumber: string }) => {
    const order = records.purchaseOrders.find((po) => String(po.id) === String(poId));
    if (!order) return false;
    return save({
      live: () =>
        api.receiveGoods({
          poNumber: order.poNumber,
          qtyReceived: quantity,
          batchNumber: details.batchNumber,
          serialNumber: details.serialNumber,
          locationCode: 'PH-CENTRAL',
        }),
      offline: () => {
        const received = Number(order.rrQtyReceived || 0) + quantity;
        change('purchaseOrders', (rows) =>
          rows.map((po) =>
            po.id === order.id
              ? { ...po, rrQtyReceived: received, status: received >= Number(po.poQty) ? 'AWAITING_VENDOR_INVOICE' : 'PARTIALLY_RECEIVED' }
              : po,
          ),
        );
        addLot(order.sku, quantity, {
          lotNumber: details.batchNumber,
          serialNumber: details.serialNumber,
          location: CENTRAL_DEPOT,
          description: order.itemDescription,
          itemClass: order.itemClass,
          unitCost: Number(order.totalAmount) / Number(order.poQty),
        });
      },
      refresh: ['purchaseOrders', 'inventory'],
      title: 'Receipt saved',
      message: `${quantity} added to stock from ${order.poNumber}.`,
      failure: 'The receipt was not saved',
      log: `Received ${quantity} units on ${order.poNumber}, lot ${details.batchNumber}`,
    });
  };

  const addLot = (sku: string, quantity: number, lot: any) =>
    change('inventory', (rows) => {
      const sameProduct = rows.filter((row) => row.sku === sku);
      const onHand = sameProduct.reduce((sum, row) => sum + Number(row.onHand), 0);
      const oldCost = Number(sameProduct[0]?.wmaCost) || 0;
      const wmaCost = lot.unitCost ? roundMoney((onHand * oldCost + quantity * lot.unitCost) / (onHand + quantity)) : oldCost;
      const existing = sameProduct.find((row) => row.lotNumber === lot.lotNumber && row.location === lot.location);
      const updated = rows.map((row) => {
        if (row.sku !== sku) return row;
        if (row.id !== existing?.id) return { ...row, wmaCost };
        return {
          ...row,
          wmaCost,
          onHand: Number(row.onHand) + quantity,
          available: Number(row.available) + quantity,
          expiryDate: lot.expiryDate || row.expiryDate,
        };
      });
      if (existing) return updated;
      return [
        {
          ...sameProduct[0],
          id: localId('lot'),
          sku,
          description: sameProduct[0]?.description ?? lot.description,
          itemClass: sameProduct[0]?.itemClass ?? lot.itemClass,
          unit: sameProduct[0]?.unit ?? 'Units',
          location: lot.location,
          lotNumber: lot.lotNumber,
          serialNumber: lot.serialNumber ?? '',
          expiryDate: lot.expiryDate ?? '',
          onHand: quantity,
          reserved: 0,
          available: quantity,
          wmaCost,
          status: 'NORMAL',
        },
        ...updated,
      ];
    });

  const addStock = (stock: any) =>
    save({
      live: () => api.addStock({ sku: stock.sku, location: stock.location, batchNumber: stock.lotNumber, expiryDate: stock.expiryDate, qty: stock.qty }),
      offline: () => addLot(stock.sku, stock.qty, stock),
      refresh: ['inventory'],
      title: 'Stock added',
      message: `${stock.qty} ${String(stock.unit ?? 'units').toLowerCase()} of ${stock.sku} in lot ${stock.lotNumber}.`,
      failure: 'The stock was not added',
      log: `Added ${stock.qty} units of ${stock.sku}, lot ${stock.lotNumber}`,
    });

  const saveVendorInvoice = (invoice: any) =>
    save({
      live: () => api.createVendorInvoice(invoice),
      offline: () => {
        change('vendorInvoices', (rows) => [
          {
            id: localId('vendor-invoice'),
            invoiceNumber: invoice.invoiceNo,
            poNumber: invoice.poNo,
            vendorName: invoice.vendorName,
            invoiceDate: invoice.invoiceDate,
            totalAmount: invoice.amount,
            invoicedQty: invoice.invoicedQty,
            unitPrice: invoice.unitPrice,
            attachmentUrl: invoice.fileName,
            matchStatus: 'PENDING',
            matchedAt: null,
          },
          ...rows.filter((row) => row.poNumber !== invoice.poNo || row.matchStatus === 'VERIFIED_3WAY'),
        ]);
        change('purchaseOrders', (rows) => rows.map((po) => (po.poNumber === invoice.poNo ? { ...po, invoiceRef: invoice.invoiceNo } : po)));
      },
      refresh: ['vendorInvoices', 'purchaseOrders'],
      title: 'Invoice recorded',
      message: `Match ${invoice.invoiceNo} with ${invoice.poNo} next.`,
      failure: 'The invoice was not saved',
      log: `Recorded vendor invoice ${invoice.invoiceNo} for ${invoice.poNo}`,
    });

  const confirmMatch = (invoice: any, order: any) =>
    save({
      live: async () => {
        const result = await api.matchVendorInvoice(String(invoice.id));
        if (result && !result.matched) {
          await refreshLists(['vendorInvoices', 'purchaseOrders']);
          throw new Error(
            `The documents differ by ${Math.abs(Number(result.qtyDelta) || Number(result.grQtyDelta) || 0)} units and ${formatPeso(Math.abs(Number(result.amountDelta) || 0))}.`,
          );
        }
        return result;
      },
      offline: () => {
        change('vendorInvoices', (rows) => rows.map((row) => (row.id === invoice.id ? { ...row, matchStatus: 'VERIFIED_3WAY', matchedAt: new Date().toISOString() } : row)));
        change('purchaseOrders', (rows) => rows.map((po) => (po.id === order.id ? { ...po, status: 'VERIFIED_3WAY', invoiceRef: invoice.invoiceNumber } : po)));
      },
      refresh: ['vendorInvoices', 'purchaseOrders'],
      title: 'Match confirmed',
      message: `You can now request payment for ${invoice.invoiceNumber}.`,
      failure: 'The match was not confirmed',
      log: `Verified the 3-way match for ${invoice.invoiceNumber} against ${order.poNumber}`,
    });

  const createPaymentRequest = (request: any) =>
    save({
      live: () => api.createRFP(request),
      offline: () => {
        change('rfps', (rows) => [
          { ...request, id: localId('rfp'), createdAt: new Date().toISOString(), releasedBank: null, releasedRefNo: null, releasedAt: null },
          ...rows,
        ]);
        change('approvals', (rows) => [
          newApproval({ qrn: request.rfpNo, type: 'Request for Payment', maker: request.requestedBy, reviewerStatus: 'APPROVED', totalAmount: request.amount }),
          ...rows,
        ]);
      },
      refresh: ['rfps', 'approvals'],
      title: 'Payment request sent for approval',
      message: `The General Manager decides on ${request.rfpNo} next.`,
      failure: 'The payment request was not saved',
      log: `Created payment request ${request.rfpNo}`,
    });

  const releasePayment = (id: string, bank: string, refNo: string) => {
    const number = records.rfps.find((row) => String(row.id) === id)?.rfpNo ?? 'the request';
    return save({
      live: () => api.releaseRFP(id, { bank, refNo }),
      offline: () =>
        change('rfps', (rows) =>
          rows.map((row) =>
            String(row.id) === id
              ? { ...row, status: 'DISBURSED_PAID', releasedBank: bank, releasedRefNo: refNo, releasedAt: new Date().toISOString() }
              : row,
          ),
        ),
      refresh: ['rfps'],
      title: 'Payment recorded',
      message: `${number} is marked as paid.`,
      failure: 'The payment was not recorded',
      log: `Released payment for ${number} through ${bank}, ${refNo}`,
    });
  };

  const decide = async (id: string, stage: ApprovalStage, decision: 'approve' | 'reject'): Promise<boolean> => {
    const approval = records.approvals.find((item) => item.id === id);
    if (!approval) return false;
    const isAllowed = decision === 'approve' ? canApproveApprovalStage : canRejectApprovalStage;
    if (!isAllowed(role, stage, approval)) {
      const roleName = ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
      notify({ severity: 'warning', title: 'You cannot decide on this step', message: `${roleName} has no right to ${decision} ${approval.qrn} now.` });
      return false;
    }
    const stageKey = { reviewer: 'reviewerStatus', gm: 'gmStatus', board: 'boardStatus' }[stage];
    const after = { ...approval, [stageKey]: decision === 'approve' ? 'APPROVED' : 'REJECTED' };
    const isApproved = after.reviewerStatus === 'APPROVED' && after.gmStatus === 'APPROVED' && ['APPROVED', 'NOT_REQUIRED'].includes(after.boardStatus);
    const nextStatus = (approvedStatus: string) => {
      if (decision === 'reject') return 'REJECTED';
      if (isApproved) return approvedStatus;
      return after.gmStatus === 'APPROVED' ? 'PENDING_BOARD' : 'PENDING_GM';
    };

    return save({
      live: () => api.updateApproval(id, decision),
      offline: () => {
        change('approvals', (rows) => rows.map((row) => (row.id === id ? after : row)));
        if (approval.type === 'Purchase Order') {
          change('purchaseOrders', (rows) => rows.map((row) => (row.poNumber === approval.qrn ? { ...row, status: nextStatus('APPROVED') } : row)));
        } else if (approval.type === 'Request for Payment') {
          change('rfps', (rows) =>
            rows.map((row) => (row.rfpNo === approval.qrn ? { ...row, status: nextStatus(after.boardStatus === 'APPROVED' ? 'APPROVED_BOARD' : 'APPROVED') } : row)),
          );
        } else if (decision === 'reject' || isApproved) {
          change('quotations', (rows) => rows.map((row) => (row.qrn === approval.qrn ? { ...row, status: nextStatus('AWAITING_CLIENT_APPROVAL') } : row)));
        }
      },
      refresh: ['approvals', 'purchaseOrders', 'rfps', 'quotations'],
      title: decision === 'approve' ? `${approval.qrn} approved` : `${approval.qrn} rejected`,
      message: decision === 'reject' ? 'The request stops here.' : isApproved ? 'All approvals are complete.' : 'It moves to the next approver.',
      failure: decision === 'approve' ? 'The approval was not saved' : 'The rejection was not saved',
      log: `${decision === 'approve' ? 'Approved' : 'Rejected'} ${approval.qrn}`,
    });
  };

  const allocateCheck = (checkNo: string, bank: string, amount: number, allocations: CheckAllocation[]) =>
    save({
      live: () => api.allocateCollection({ checkNo, bank, amount, allocations }),
      offline: () => {
        const paidOn = new Map(allocations.map((item) => [item.invoiceNo, item.amount]));
        const client = records.soaRows.find((row) => paidOn.has(row.salesInvoiceNo))?.clientName ?? '';
        change('soaRows', (rows) =>
          rows.map((row) => (paidOn.has(row.salesInvoiceNo) ? { ...row, amountPaid: roundMoney(Number(row.amountPaid) + paidOn.get(row.salesInvoiceNo)!) } : row)).map(withBalance),
        );
        change('qboQueue', (rows) => [
          {
            id: localId('export'),
            docType: 'Customer Payment Collection',
            docNumber: checkNo,
            entityName: client,
            amount,
            qboRefId: 'Awaiting Manual Export',
            syncStatus: 'QUEUED',
            lastAttempt: new Date().toISOString(),
            errorMessage: '',
          },
          ...rows,
        ]);
      },
      refresh: ['soaRows', 'qboQueue'],
      title: 'Check recorded',
      message: `${checkNo} is applied to ${allocations.length} ${allocations.length === 1 ? 'invoice' : 'invoices'}.`,
      failure: 'The check was not recorded',
      log: `Applied check ${checkNo} to ${allocations.map((item) => item.invoiceNo).join(', ')}`,
    });

  const saveInvoice = async (entry: InvoiceEntry, id?: string) => {
    // Checks find invoices by number, so a number can exist only once. The server checks the same.
    if (records.soaRows.some((row) => row.salesInvoiceNo === entry.salesInvoiceNo && String(row.id) !== id)) {
      notify({ severity: 'error', title: 'The invoice was not saved', message: `Invoice ${entry.salesInvoiceNo} already exists. Enter another number.` });
      return false;
    }
    return save({
      live: () => (id ? api.updateSoaRow(id, entry) : api.addSoaRow(entry)),
      offline: () =>
        change('soaRows', (rows) => {
          if (id) return rows.map((row) => (String(row.id) === id ? withBalance({ ...row, ...entry }) : row));
          const { clientName, terms, salesperson, preparedBy } = rows.find((row) => row.soaNumber === entry.soaNumber) ?? {};
          return [...rows, withBalance({ id: localId('invoice'), clientName, terms, salesperson, preparedBy, ...entry })];
        }),
      refresh: ['soaRows'],
      title: id ? 'Invoice changed' : 'Invoice added',
      message: `The client balance now includes ${entry.salesInvoiceNo}.`,
      failure: 'The invoice was not saved',
      log: `${id ? 'Changed' : 'Added'} invoice ${entry.salesInvoiceNo} on ${entry.soaNumber}`,
    });
  };

  const deleteInvoice = (id: string, salesInvoiceNo: string) =>
    save({
      live: () => api.deleteSoaRow(id),
      offline: () => change('soaRows', (rows) => rows.filter((row) => String(row.id) !== id)),
      refresh: ['soaRows'],
      title: 'Invoice removed',
      message: `${salesInvoiceNo} no longer counts in the client balance.`,
      failure: 'The invoice was not removed',
      log: `Removed invoice ${salesInvoiceNo}`,
    });

  const markExported = (id: string) => {
    const number = records.qboQueue.find((row) => row.id === id)?.docNumber ?? 'The document';
    return save({
      live: () => api.syncQBOItem(id),
      offline: () =>
        change('qboQueue', (rows) => rows.map((row) => (row.id === id ? { ...row, syncStatus: 'SYNCED', errorMessage: '', lastAttempt: new Date().toISOString() } : row))),
      refresh: ['qboQueue'],
      title: 'Marked as exported',
      message: `${number} is off the list.`,
      failure: 'The export list was not changed',
      log: `Marked ${number} as exported to QuickBooks`,
    });
  };

  const resetSampleData = async (): Promise<boolean> => {
    if (isLive) {
      try {
        if (!(await api.resetDemo())) throw new Error(NO_ANSWER);
      } catch (error) {
        notify({ severity: 'error', title: 'The sample data was not reset', message: describeError(error) });
        return false;
      }
      await connect();
    } else {
      setRecords(SAMPLE_RECORDS);
      addLog('Reset the sample data');
    }
    notify({ severity: 'success', title: 'Sample data reset', message: 'Every record is back to the original sample data.' });
    return true;
  };

  /** Barcodes and the user list exist only in the browser: the server has no way to change them yet. */
  const saveBarcode = (sku: string, barcode: string) => {
    change('inventory', (rows) => rows.map((row) => (row.sku === sku ? { ...row, barcode } : row)));
    addLog(`Changed the barcode of ${sku}`);
    notify({ severity: 'success', title: 'Barcode saved', message: `${sku} now uses ${barcode}.` });
  };

  const saveUser = (user: DemoUser, isNew: boolean) => {
    addLog(isNew ? `Added user ${user.name} as ${user.role}` : `Changed the access of ${user.name} to ${user.role}`);
    notify({ severity: 'success', title: isNew ? 'User added' : 'Access changed', message: `${user.name} has the role ${user.role} until you reload the page.` });
  };

  return {
    records,
    connection,
    demoStatus,
    acceptQuotation,
    addStock,
    allocateCheck,
    approve: (id: string, stage: ApprovalStage) => decide(id, stage, 'approve'),
    confirmMatch,
    createPaymentRequest,
    createPurchaseOrder,
    createQuotation,
    deleteInvoice,
    markExported,
    receiveOrder,
    reject: (id: string, stage: ApprovalStage) => decide(id, stage, 'reject'),
    releasePayment,
    resetSampleData,
    saveBarcode,
    saveInvoice,
    saveRoi,
    saveUser,
    saveVendorInvoice,
    submitQuotation,
  };
}

function withBalance(row: any) {
  return { ...row, invoiceBalance: roundMoney(Number(row.invoiceAmount) - Number(row.amountPaid)) };
}
