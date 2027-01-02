// REST API Client for Accustandard Go Backend

import { DEFAULT_ROLE, isRole, type Role } from '@/lib/permissions';

const API_BASE_URL = `${process.env.NEXT_PUBLIC_ACCUSTANDARD_BASE_PATH ?? ''}/api/v1`;
let activeDemoRole: Role = DEFAULT_ROLE;

export function setDemoRole(role: Role) {
  if (isRole(role)) activeDemoRole = role;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit,
  config: { strict?: boolean } = {},
): Promise<T | null> {
  try {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
        'X-Demo-Role': activeDemoRole,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null) as { error?: string } | null;
      const message = errorBody?.error || `Request failed with status ${response.status}`;
      if (config.strict) throw new ApiRequestError(message, response.status);
      console.warn(`[API] Fetch failed for ${url}: ${message}`);
      return null;
    }

    if (response.status === 204) return null;
    return (await response.json()) as T;
  } catch (error) {
    if (config.strict && error instanceof ApiRequestError) throw error;
    console.warn(`[API] Network error for ${endpoint}:`, error);
    return null;
  }
}

export async function getInventory() {
  return fetchApi<any[]>('/inventory');
}

export async function addStock(stockData: any) {
  return fetchApi<any>('/inventory/stock', {
    method: 'POST',
    body: JSON.stringify(stockData),
  }, { strict: true });
}

export async function getReadiness() {
  return fetchApi<{ status?: string; db?: string }>('/readiness');
}

export async function getReplenishment() {
  return fetchApi<any[]>('/replenishment');
}

export async function getRFQs() {
  return fetchApi<any[]>('/rfqs');
}

export async function createRFQ(rfqData: any) {
  return fetchApi<any>('/rfqs', {
    method: 'POST',
    body: JSON.stringify(rfqData),
  }, { strict: true });
}

export async function getApprovals() {
  return fetchApi<any[]>('/approvals');
}

export async function updateApproval(id: string, action: 'approve' | 'reject', remarks?: string) {
  return fetchApi<any>(`/approvals/${id}/${action}`, {
    method: 'POST',
    body: JSON.stringify({ remarks }),
  }, { strict: true });
}

export async function getQuotations() {
  return fetchApi<any[]>('/quotations');
}

export async function createQuotation(quotationData: any) {
  return fetchApi<any>('/quotations', {
    method: 'POST',
    body: JSON.stringify(quotationData),
  }, { strict: true });
}

export async function submitQuotation(id: string) {
  return fetchApi<any>(`/quotations/${encodeURIComponent(id)}/submit`, {
    method: 'POST',
  }, { strict: true });
}

export async function acceptQuotation(id: string, acceptanceData: any) {
  return fetchApi<any>(`/quotations/${encodeURIComponent(id)}/accept`, {
    method: 'POST',
    body: JSON.stringify(acceptanceData),
  }, { strict: true });
}

export async function calculateROI(roiData: any) {
  return fetchApi<any>('/roi/calculate', {
    method: 'POST',
    body: JSON.stringify(roiData),
  }, { strict: true });
}

export async function getROIs(rfqNo?: string) {
  const query = rfqNo ? `?rfqNo=${encodeURIComponent(rfqNo)}` : '';
  return fetchApi<any[]>(`/roi${query}`);
}

export async function getVendorInvoices() {
  return fetchApi<any[]>('/vendor-invoices');
}

export async function createVendorInvoice(invoiceData: any) {
  return fetchApi<any>('/vendor-invoices', {
    method: 'POST',
    body: JSON.stringify(invoiceData),
  }, { strict: true });
}

export async function matchVendorInvoice(id: string) {
  return fetchApi<any>(`/vendor-invoices/${encodeURIComponent(id)}/match`, {
    method: 'POST',
  }, { strict: true });
}

export async function addSoaRow(rowData: any) {
  return fetchApi<any>('/soa/rows', {
    method: 'POST',
    body: JSON.stringify(rowData),
  }, { strict: true });
}

export async function updateSoaRow(id: string, rowData: any) {
  return fetchApi<any>(`/soa/rows/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(rowData),
  }, { strict: true });
}

export async function deleteSoaRow(id: string) {
  return fetchApi<any>(`/soa/rows/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }, { strict: true });
}

export interface DemoStatus {
  /** Someone changed the sample data since the last reset. */
  changed: boolean;
  /** When the data resets by itself, or null if it is unchanged or the automatic reset is off. */
  resetsAt: string | null;
}

export async function getDemoStatus() {
  return fetchApi<DemoStatus>('/demo/status');
}

export async function resetDemo() {
  return fetchApi<any>('/demo/reset', {
    method: 'POST',
  }, { strict: true });
}

export async function getSOA() {
  return fetchApi<any[]>('/soa');
}

export async function allocateCollection(allocationData: any) {
  return fetchApi<any>('/soa/allocate-collection', {
    method: 'POST',
    body: JSON.stringify(allocationData),
  }, { strict: true });
}

export async function getPurchaseOrders() {
  return fetchApi<any[]>('/purchase-orders');
}

export async function createPurchaseOrder(poData: any) {
  return fetchApi<any>('/purchase-orders', {
    method: 'POST',
    body: JSON.stringify(poData),
  }, { strict: true });
}

export async function receiveGoods(goodsReceiptData: any) {
  return fetchApi<any>('/inventory/receive', {
    method: 'POST',
    body: JSON.stringify(goodsReceiptData),
  }, { strict: true });
}

export async function getRFPs() {
  return fetchApi<any[]>('/rfps');
}

export async function createRFP(rfpData: any) {
  return fetchApi<any>('/rfps', {
    method: 'POST',
    body: JSON.stringify(rfpData),
  }, { strict: true });
}

export async function releaseRFP(id: string, releaseData: any) {
  return fetchApi<any>(`/rfps/${id}/release`, {
    method: 'POST',
    body: JSON.stringify(releaseData),
  }, { strict: true });
}

export async function getQBOQueue() {
  return fetchApi<any[]>('/qbo-queue');
}

export async function syncQBOItem(id: string) {
  return fetchApi<any>(`/qbo-queue/${id}/sync`, {
    method: 'POST',
  }, { strict: true });
}

export async function getAuditLogs() {
  return fetchApi<any[]>('/audit-logs');
}
