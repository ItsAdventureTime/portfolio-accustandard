'use client';

import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  Search,
  ShieldCheck,
  Clock,
  User,
  Plus,
  Edit,
  Lock,
  X,
  CheckCircle2,
  AlertTriangle,
  Save,
  ShieldAlert,
  Eye,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';
import { StatusTick } from '@/components/common/StatusTick';
import type { NotificationInput } from '@/components/common/NotificationCenter';
import {
  canUseOperation,
  canManageUsers,
  DEFAULT_ROLE,
  getAllowedModuleViews,
  normalizeRole,
  ROLE_OPTIONS,
  TAB_LABELS,
  type Role,
} from '@/lib/permissions';

interface SystemAuditTrailProps {
  auditLogs: any[];
  viewAsRole?: Role;
  onShowNotification?: (notification: NotificationInput) => void;
  onAddAuditLog?: (action: string, actorRole?: Role) => void;
  onOpenStartupImportModal?: () => void;
  onResetDemoData?: () => void | Promise<boolean | void>;
}

const ALL_AVAILABLE_MODULE_VIEWS = Object.values(TAB_LABELS);

export const SystemAuditTrail: React.FC<SystemAuditTrailProps> = ({
  auditLogs,
  viewAsRole = 'Admin',
  onShowNotification,
  onAddAuditLog,
  onOpenStartupImportModal,
  onResetDemoData,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'AUDIT' | 'USERS'>('USERS');
  const [filterQuery, setFilterQuery] = useState('');
  const [isResettingDemo, setIsResettingDemo] = useState(false);

  const canEditUsers = canManageUsers(viewAsRole);

  // Initial Registered System Users & RBAC Permissions Matrix
  const [userList, setUserList] = useState([
    { id: 'usr-1', name: 'System Administrator', role: 'Admin', allowedViews: getAllowedModuleViews('Admin'), status: 'ACTIVE' },
    { id: 'usr-2', name: 'Arthur Pendelton', role: 'Board Chairman', allowedViews: getAllowedModuleViews('Board Chairman'), status: 'ACTIVE' },
    { id: 'usr-3', name: 'Rachel Morgan', role: 'General Manager', allowedViews: getAllowedModuleViews('General Manager'), status: 'ACTIVE' },
    { id: 'usr-4', name: 'Hannah Brooks', role: 'Bookkeeper', allowedViews: getAllowedModuleViews('Bookkeeper'), status: 'ACTIVE' },
    { id: 'usr-5', name: 'Claire Bennett', role: 'Bookkeeper', allowedViews: getAllowedModuleViews('Bookkeeper'), status: 'ACTIVE' },
    { id: 'usr-6', name: 'Lauren Mitchell, MLS', role: 'Marketing', allowedViews: getAllowedModuleViews('Marketing'), status: 'ACTIVE' },
    { id: 'usr-7', name: 'Ethan Carter', role: 'Sales', allowedViews: getAllowedModuleViews('Sales'), status: 'ACTIVE' },
    { id: 'usr-8', name: 'Nathan Reed', role: 'Sales', allowedViews: getAllowedModuleViews('Sales'), status: 'ACTIVE' },
    { id: 'usr-9', name: 'Marcus Sullivan', role: 'Warehouse', allowedViews: getAllowedModuleViews('Warehouse'), status: 'ACTIVE' },
  ]);

  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>('Sales');

  // Modal Editing State
  const [editingUserModal, setEditingUserModal] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<Role>(DEFAULT_ROLE);

  const handleOpenEditUser = (usr: any) => {
    setEditingUserModal(usr);
    setEditName(usr.name);
    setEditRole(normalizeRole(usr.role));
  };

  const handleSaveUserPermissions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditUsers) {
      if (onShowNotification) onShowNotification({ severity: 'info', title: 'Access restricted', message: `Role [${viewAsRole}] cannot modify user permissions.` });
      return;
    }

    if (!editingUserModal) return;
    const canonicalViews = getAllowedModuleViews(editRole);
    const intendedName = editName.trim() || editingUserModal.name;
    setUserList((prev) =>
      prev.map((usr) => {
        if (usr.id === editingUserModal.id) {
          return {
            ...usr,
            name: intendedName,
            role: editRole,
            allowedViews: canonicalViews,
          };
        }
        return usr;
      })
    );

    if (onShowNotification) onShowNotification({ severity: 'success', title: 'User access updated', message: `Updated the system user profile and permissions for ${intendedName}.` });
    if (onAddAuditLog) onAddAuditLog(`Updated user permissions matrix for ${intendedName} (Role: ${editRole})`, viewAsRole);
    setEditingUserModal(null);
  };

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(
      (log) =>
        log.user.toLowerCase().includes(filterQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(filterQuery.toLowerCase()) ||
        log.time.toLowerCase().includes(filterQuery.toLowerCase())
    );
  }, [auditLogs, filterQuery]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditUsers) {
      if (onShowNotification) onShowNotification({ severity: 'info', title: 'Access restricted', message: `Role [${viewAsRole}] cannot create users.` });
      return;
    }
    if (!newUserName.trim()) {
      if (onShowNotification) onShowNotification({ severity: 'warning', title: 'User name required', message: 'Enter a full name for the new system user.' });
      return;
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: newUserName.trim(),
      role: newUserRole,
      allowedViews: getAllowedModuleViews(newUserRole),
      status: 'ACTIVE',
    };

    setUserList((prev) => [...prev, newUser]);
    if (onShowNotification) onShowNotification({ severity: 'success', title: 'User registered', message: `Registered ${newUserName} as ${newUserRole}.` });
    if (onAddAuditLog) onAddAuditLog(`Registered new system user ${newUserName} with role ${newUserRole}`, viewAsRole);
    setNewUserName('');
  };

  return (
    <div className="feature-module space-y-6 text-ink">
      {/* Module Title & Actions Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-ledger-deep" />
            User setup &amp; audit log
          </h2>
          <p className="text-xs sm:text-sm text-ink-3 font-medium mt-0.5">
            User setup and module access matrix &bull; COSO internal control supervision &bull; Active role: [{viewAsRole}]
          </p>
        </div>

        {/* Tab Switcher & Startup Import Action */}
        <div className="flex items-center gap-3 flex-wrap">
          {onResetDemoData && normalizeRole(viewAsRole) === 'Admin' && (
            <button
              type="button"
              disabled={isResettingDemo}
              onClick={async () => {
                setIsResettingDemo(true);
                try {
                  await onResetDemoData();
                } finally {
                  setIsResettingDemo(false);
                }
              }}
              className="action-supporting text-xs sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isResettingDemo ? 'Resetting demo data…' : 'Reset demo data'}</span>
            </button>
          )}
          {onOpenStartupImportModal && canUseOperation(viewAsRole, 'import') && canEditUsers && (
            <details className="action-disclosure relative">
              <summary>
                <span>More actions</span>
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-[calc(100%+0.5rem)] z-20 flex min-w-[16rem] flex-col gap-1 rounded-sm border border-rule bg-paper p-2">
                <button
                  type="button"
                  onClick={onOpenStartupImportModal}
                  className="action-quiet w-full justify-start text-left text-xs sm:text-sm"
                >
                  <Plus className="w-4 h-4 text-ledger-deep" />
                  <span>Startup cutover data import</span>
                </button>
              </div>
            </details>
          )}

          <div className="bg-paper-3 p-1.5 rounded-sm flex max-w-full flex-wrap gap-1.5 border border-rule-strong/80">
            <button
              type="button"
              role="tab"
              onClick={() => setActiveSubTab('USERS')}
                aria-selected={activeSubTab === 'USERS'}
                className="action-segment flex items-center gap-2 text-xs sm:text-sm"
            >
              <User className="w-4 h-4" />
              <span>User &amp; role setup ({userList.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              onClick={() => setActiveSubTab('AUDIT')}
                aria-selected={activeSubTab === 'AUDIT'}
                className="action-segment flex items-center gap-2 text-xs sm:text-sm"
            >
              <Clock className="w-4 h-4" />
              <span>Audit action stream ({auditLogs.length})</span>
            </button>
          </div>
        </div>
      </div>

      {activeSubTab === 'USERS' ? (
        /* User & Allowed View Setup Matrix */
        <div className="space-y-4">
          {/* Add User Form */}
          <form onSubmit={handleAddUser} className="wayfinding-card p-5 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Plus className="w-4 h-4 text-ledger-deep" />
              Register New System User &amp; Assign Role
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label htmlFor="systemaudittrail-field-1" className="mb-1 block font-medium text-ink-2">User full name *</label>
                <input id="systemaudittrail-field-1"
                  type="text"
                  placeholder="e.g. Nathan Reed"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  disabled={!canEditUsers}
                  className="w-full rounded-sm border border-rule-strong bg-paper-2 px-3.5 py-2.5 font-normal text-ink focus:border-ledger focus:outline-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="systemaudittrail-field-2" className="mb-1 block font-medium text-ink-2">Assigned system role</label>
                <select id="systemaudittrail-field-2"
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(normalizeRole(e.target.value))}
                  disabled={!canEditUsers}
                  className="w-full cursor-pointer rounded-sm border border-rule-strong bg-paper-2 px-3.5 py-2.5 font-normal text-ink focus:border-ledger focus:outline-none"
                >
                  {ROLE_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={!canEditUsers}
                  className="action-primary w-full rounded-sm text-xs sm:text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add System User</span>
                </button>
              </div>
            </div>
          </form>

          {/* User Access Matrix Table */}
          <div className="wayfinding-card overflow-hidden">
            <div className="p-4 bg-paper-2 border-b border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  User access and allowed module view permissions
                </h3>
                <p className="text-xs text-ink-3 font-medium">
                  {canEditUsers ? 'Click any user row or card to modify the assigned role and module permissions' : 'Read-only view. Only Admin and Board Chairman roles can edit user access.'}
                </p>
              </div>
              <span className={`w-fit rounded-sm border px-3 py-1 text-xs font-medium ${canEditUsers ? 'border-ledger-rule bg-ledger-soft text-ledger-deep' : 'border-oxblood-rule bg-oxblood-soft text-oxblood-deep'}`}>
                {canEditUsers ? 'Admin controls available' : 'Read-only mode'}
              </span>
            </div>

            {/* Mobile Card List Layout for User Access Matrix */}
            <div className="block sm:hidden p-3.5 space-y-3 bg-paper-2/50">
              {userList.map((usr) => (
                <div
                  key={usr.id}
                  className="bg-paper p-4 rounded-sm border border-rule space-y-3"
                >
                  <div className="flex justify-between items-center gap-2 border-b border-rule pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-ledger-soft text-ledger-deep rounded-sm">
                        <User className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-semibold text-ink">{usr.name}</span>
                    </div>
                    <span className="rounded-sm border border-ledger-rule bg-ledger-soft px-2.5 py-1 text-xs font-medium text-ledger-deep">
                      {usr.role}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-medium tracking-wider text-ink-3">
                      Allowed module views ({usr.allowedViews.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {usr.allowedViews.map((v) => (
                        <span
                          key={v}
                          className="rounded-sm border border-rule bg-paper-3 px-2.5 py-1 text-xs font-medium text-ink"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-rule flex justify-between items-center text-xs font-bold text-ink-3">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-ledger-deep">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Active &bull; COSO Verified
                    </span>
                    <button type="button" onClick={() => handleOpenEditUser(usr)} className="action-quiet min-h-[44px] px-2 py-1 text-[11px] text-ledger-deep">
                      Edit access <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block table-responsive-wrapper">
              <table className="wayfinding-grid w-full text-left text-sm border-collapse">
                <caption className="sr-only">System users and role-derived module access</caption>
                <thead className="border-b border-rule bg-paper-3 text-xs font-semibold text-ink-2">
                  <tr>
                    <th scope="col" className="p-4">User Name</th>
                    <th scope="col" className="p-4">Role</th>
                    <th scope="col" className="p-4">Allowed Module Views</th>
                    <th scope="col" className="p-4 text-center">Account Security</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule font-medium text-ink">
                  {userList.map((usr) => (
                    <tr
                      key={usr.id}
                      className="hover:bg-ledger-soft/50 transition group"
                    >
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditUser(usr);
                          }}
                          className="flex items-center gap-1.5 rounded-sm border border-ledger-rule/90 bg-ledger-soft/90 px-3 py-1.5 text-xs font-semibold text-ledger-deep transition-all group hover:bg-ledger hover:text-paper sm:text-sm"
                          title="Click to inspect and edit user role & access permissions"
                        >
                          <User className="w-4 h-4 text-ledger-deep group-hover:text-paper shrink-0" />
                          <span>{usr.name}</span>
                          <Eye className="w-3.5 h-3.5 text-ledger group-hover:text-paper shrink-0 ml-0.5 opacity-80 group-hover:opacity-100" />
                        </button>
                      </td>
                      <td className="p-4 text-sm font-semibold text-ledger-deep">{usr.role}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1.5">
                          {usr.allowedViews.map((v) => (
                            <span key={v} className="rounded-sm border border-rule-strong bg-paper-3 px-2.5 py-1 text-xs font-medium text-ink">
                              {v}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-ledger-rule bg-ledger-soft px-3 py-1 text-xs font-medium text-ledger-deep">
                          <CheckCircle2 className="w-3.5 h-3.5 text-ledger-deep" />
                          Active &bull; COSO Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Audit Log Stream */
        <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-sm border border-rule bg-paper p-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-3 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Filter audit logs by user, timestamp, or action description..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="w-full rounded-sm border border-rule-strong bg-paper-2 py-2 pl-10 pr-4 text-sm font-normal text-ink focus:outline-none focus:ring-2 focus:ring-ledger"
              />
            </div>
          </div>

          <div className="record-sheet overflow-hidden">
            <div className="p-4 bg-paper-2 border-b border-rule flex justify-between items-center">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="w-4 h-4 text-ledger-deep" />
                Audit action log records
              </h3>
              <span className="font-mono text-xs font-medium text-ink-3">{filteredLogs.length} log entries</span>
            </div>

            <div className="divide-y divide-rule text-xs sm:text-sm">
              {filteredLogs.map((log, index) => (
                <div key={log.id} className="flex items-stretch hover:bg-paper-2 transition">
                  <span className="flex w-10 shrink-0 items-center justify-center border-r border-rule bg-paper-2 px-2">
                    <StatusTick state="agreed" />
                  </span>
                  <div className="flex flex-1 items-start gap-3 p-4">
                    <span className="xref-margin hidden shrink-0 self-stretch items-center pt-1 sm:flex">
                      A-{String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="p-2 bg-paper-3 text-ink-2 rounded-sm shrink-0 mt-0.5">
                      <Clock className="w-4 h-4 text-ledger-deep" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center gap-3">
                        <span className="flex items-center gap-1.5 font-semibold text-ledger-deep">
                          <User className="w-4 h-4 text-ink-3" />
                          {log.user}
                        </span>
                        <span className="font-mono text-xs text-ink-3 font-semibold">{log.time}</span>
                      </div>
                      <p className="font-medium text-ink">{log.action}</p>
                    </div>
                  </div>
                </div>
              ))}

              {filteredLogs.length === 0 && (
                <div className="p-8 text-center text-ink-3 font-bold">
                  No audit log entries matching &quot;{filterQuery}&quot;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit User Permissions Modal Overlay */}
      {editingUserModal && (
        <AccessibleModal
          isOpen={Boolean(editingUserModal)}
          onClose={() => setEditingUserModal(null)}
          title={`User access matrix: ${editingUserModal.name}`}
          description="Review role-derived module access for this user."
          size="lg"
          contentClassName="text-ink"
        >
          <div className="modal-panel gap-6 p-6 text-ink text-sm sm:p-8">
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-rule pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-ledger-deep text-paper rounded-sm">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink sm:text-lg">
                    User access matrix: {editingUserModal.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-3 font-medium">Assigned System Role &amp; Module Permissions</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingUserModal(null)}
                aria-label="Close user access matrix"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Permission Restriction Notice for Non-Admin/Board roles */}
            {!canEditUsers && (
              <div className="p-4 bg-oxblood-soft border border-oxblood-rule rounded-sm text-oxblood-deep flex items-start gap-3 font-semibold text-xs sm:text-sm">
                <ShieldAlert className="w-6 h-6 text-oxblood-deep shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-oxblood-deep text-sm">Role Modification Restricted</span>
                  <span>
                    Your active role <strong>[{viewAsRole}]</strong> has read-only access to this user profile. Only <strong>Admin</strong> and <strong>Board Chairman</strong> roles can modify system roles and module view permissions.
                  </span>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSaveUserPermissions} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="systemaudittrail-field-3" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">User Full Name *</label>
                  <input id="systemaudittrail-field-3"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    disabled={!canEditUsers}
                    className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger disabled:opacity-75 disabled:bg-paper-3"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="systemaudittrail-field-4" className="font-bold text-ink-2 block mb-1 text-xs uppercase tracking-wider">Assigned System Role *</label>
                  <select id="systemaudittrail-field-4"
                    value={editRole}
                    onChange={(e) => setEditRole(normalizeRole(e.target.value))}
                    disabled={!canEditUsers}
                    className="w-full bg-paper-2 border border-rule-strong text-ink font-semibold rounded-sm px-4 py-3 text-sm sm:text-base focus:outline-none focus:border-ledger disabled:opacity-75 disabled:bg-paper-3 cursor-pointer"
                  >
                    {ROLE_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>

              {/* Module View Permissions Checkboxes */}
              <div>
                <span id="module-permissions-label" className="font-bold text-ink-2 block mb-2 text-xs uppercase tracking-wider">
                  Role-derived module view permissions
                </span>
                <div role="group" aria-labelledby="module-permissions-label" className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-paper-2 border border-rule rounded-sm">
                  {ALL_AVAILABLE_MODULE_VIEWS.map((viewName) => {
                     const isChecked = getAllowedModuleViews(editRole).includes(viewName);
                    return (
                      <label
                        key={viewName}
                        className={`flex items-center gap-3 p-3 rounded-sm border text-xs sm:text-sm font-semibold cursor-pointer transition ${
                          isChecked
                            ? 'bg-ledger-soft border-ledger-rule text-ledger-deep'
                            : 'bg-paper border-rule text-ink-3 hover:border-rule-strong'
                        } ${!canEditUsers ? 'cursor-not-allowed opacity-80' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled
                          className="w-4 h-4 rounded text-ledger-deep focus:ring-ledger"
                        />
                        <span>{viewName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 flex justify-between items-center border-t border-rule gap-3">
                <button
                  type="button"
                  onClick={() => setEditingUserModal(null)}
                  className="px-6 py-3 bg-rule hover:bg-rule-strong text-ink font-semibold text-xs sm:text-sm rounded-sm transition cursor-pointer"
                >
                  Cancel
                </button>

                {canEditUsers && (
                  <button
                    type="submit"
                    className="px-6 py-3 bg-ledger-deep hover:bg-ledger text-paper font-semibold text-xs sm:text-sm rounded-sm transition flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save User Access Matrix</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </AccessibleModal>
      )}
    </div>
  );
};
