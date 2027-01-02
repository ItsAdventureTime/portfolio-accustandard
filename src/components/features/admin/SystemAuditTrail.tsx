'use client';

import React, { useState } from 'react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field } from '@/components/common/Field';
import { FilterBar, FilterSelect, PageHeader, RecordTable, ViewSwitch, type RecordColumn } from '@/components/common/RecordTable';
import { DEMO_USERS } from '@/lib/demoData';
import { getAllowedNavLabels } from '@/lib/navigation';
import { canManageUsers, canUseOperation, ROLE_OPTIONS, type Role } from '@/lib/permissions';
import { useSearchText, useUrlChoice } from '@/lib/useUrlState';
import { formatDateTime, parseDateTimestamp } from '@/lib/workflow';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  role: string;
}

interface SystemAuditTrailProps {
  auditLogs: any[];
  viewAsRole: Role;
  isLive: boolean;
  onSaveUser: (user: DemoUser, isNew: boolean) => void;
  onOpenStartupImportModal: () => void;
  onResetDemoData: () => Promise<boolean>;
}

const roleLabel = (role: string) => ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;

function UserForm({ user, onClose, onSave }: { user: DemoUser | null; onClose: () => void; onSave: (user: DemoUser) => void }) {
  const [name, setName] = useState(user?.name ?? '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '');
  const [role, setRole] = useState<Role>((user?.role as Role) ?? 'Sales');
  return (
    <StepForm
      steps={['User']}
      submitLabel={user ? 'Save access' : 'Add user'}
      onClose={onClose}
      validate={() => (name.trim() ? null : 'Enter the full name.')}
      onSubmit={() => onSave({ id: user?.id ?? `user-${Date.now()}`, name: name.trim(), email: user?.email ?? '', jobTitle: jobTitle.trim(), role })}
    >
      {() => (
        <>
          <Field label="Full name">
            <input className="lh-input" value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />
          </Field>
          <Field label="Job title" optional>
            <input className="lh-input" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} autoComplete="off" />
          </Field>
          <Field label="Role">
            <select className="lh-input" value={role} onChange={(event) => setRole(event.target.value as Role)}>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </Field>
          <FactList facts={[{ label: 'Screens this role can open', value: getAllowedNavLabels(role).join(', ') }]} />
        </>
      )}
    </StepForm>
  );
}

export const SystemAuditTrail: React.FC<SystemAuditTrailProps> = ({
  auditLogs,
  viewAsRole,
  isLive,
  onSaveUser,
  onOpenStartupImportModal,
  onResetDemoData,
}) => {
  const [view, setView] = useUrlChoice<'log' | 'users'>('tab', 'log', ['log', 'users']);
  const [searchText, setSearchText] = useSearchText();
  const [roleFilter, setRoleFilter] = useUrlChoice<string>('role', 'all', ['all', ...ROLE_OPTIONS.map((option) => option.value)]);
  const clearFilters = () => {
    setSearchText('');
    setRoleFilter('all');
  };
  const [users, setUsers] = useState<DemoUser[]>(DEMO_USERS);
  const [editing, setEditing] = useState<DemoUser | null>(null);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  const canEdit = canManageUsers(viewAsRole);
  const query = searchText.trim().toLowerCase();
  const matches = (values: unknown[]) => !query || values.some((value) => String(value ?? '').toLowerCase().includes(query));
  const shownLogs = auditLogs.filter((log) => matches([log.user, log.action]));
  const shownUsers = users.filter((user) => (roleFilter === 'all' || user.role === roleFilter) && matches([user.name, user.jobTitle, user.role]));

  const openUser = (user: DemoUser | null) => {
    setEditing(user);
    setIsUserOpen(true);
  };

  const saveUser = (user: DemoUser) => {
    setUsers((current) => (editing ? current.map((item) => (item.id === user.id ? user : item)) : [...current, user]));
    onSaveUser(user, !editing);
  };

  const logColumns: RecordColumn<any>[] = [
    { key: 'time', header: 'Date and time', cell: (log) => formatDateTime(log.time), sortValue: (log) => parseDateTimestamp(log.time) },
    { key: 'user', header: 'User', cell: (log) => log.user, sortValue: (log) => log.user, nowrap: true },
    { key: 'action', header: 'What happened', cell: (log) => log.action },
  ];

  const userColumns: RecordColumn<DemoUser>[] = [
    { key: 'name', header: 'Name', cell: (user) => user.name, sortValue: (user) => user.name },
    { key: 'job', header: 'Job title', cell: (user) => user.jobTitle || 'Not recorded', sortValue: (user) => user.jobTitle },
    { key: 'role', header: 'Role', cell: (user) => roleLabel(user.role), sortValue: (user) => roleLabel(user.role), nowrap: true },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Users and audit log" summary="See who did what, and which screens each role can open.">
        {canUseOperation(viewAsRole, 'import') && (
          <button type="button" className="lh-btn-secondary" onClick={onOpenStartupImportModal}>Check an import file</button>
        )}
        {(viewAsRole === 'Admin' || !isLive) && (
          <button type="button" className="lh-btn-secondary" onClick={() => setIsResetOpen(true)}>Reset sample data</button>
        )}
        {view === 'users' && canEdit && (
          <button type="button" className="lh-btn-primary" onClick={() => openUser(null)}>Add user</button>
        )}
      </PageHeader>

      <ViewSwitch
        label="Users and audit log lists"
        active={view}
        onSelect={(next) => { setView(next); clearFilters(); }}
        tabs={[['log', `Audit log (${auditLogs.length})`], ['users', `Users (${users.length})`]]}
      />

      <FilterBar
        searchLabel={view === 'log' ? 'Search user or action' : 'Search name or job title'}
        searchText={searchText}
        onSearchChange={setSearchText}
        shown={view === 'log' ? shownLogs.length : shownUsers.length}
        total={view === 'log' ? auditLogs.length : users.length}
        onClear={query || (view === 'users' && roleFilter !== 'all') ? clearFilters : undefined}
      >
        {view === 'users' && (
          <FilterSelect label="Role" value={roleFilter} onChange={setRoleFilter} options={[['all', 'All roles'], ...ROLE_OPTIONS.map((option) => [option.value, option.label] as const)]} />
        )}
      </FilterBar>

      {view === 'log' ? (
        <RecordTable
          key="log"
          caption="Audit log"
          rows={shownLogs}
          allRows={auditLogs}
          rowId={(log) => String(log.id)}
          columns={logColumns}
          initialSort={{ key: 'time', direction: 'desc' }}
          emptyText={auditLogs.length === 0 ? 'No activity is recorded yet.' : 'No activity matches this search.'}
          onClearFilters={auditLogs.length === 0 ? undefined : clearFilters}
        />
      ) : (
        <>
          <RecordTable
            key="users"
            caption="Users and their roles"
            rows={shownUsers}
            allRows={users}
            rowId={(user) => user.id}
            columns={userColumns}
            openFirst={() => canEdit}
            emptyText="No users match these filters."
            onClearFilters={clearFilters}
            details={(user) => [{ label: 'Can open', value: getAllowedNavLabels(user.role).join(', ') }]}
            actions={(user) => (canEdit ? <button type="button" className="lh-btn-secondary" onClick={() => openUser(user)}>Change access</button> : null)}
          />
          <p className="text-sm text-ink-muted">
            This user list is sample data kept in your browser. Changes here are lost when you reload the page.
            {!canEdit && ' Only Admin and the Board Chairman can change access.'}
          </p>
        </>
      )}

      <DialogFrame
        isOpen={isUserOpen}
        onClose={() => setIsUserOpen(false)}
        title={editing ? `Change access for ${editing.name}` : 'Add user'}
        intro="The role decides which screens this person can open."
      >
        <UserForm user={editing} onClose={() => setIsUserOpen(false)} onSave={saveUser} />
      </DialogFrame>

      <ConfirmDialog
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        title="Reset sample data?"
        intro="Every record goes back to the original sample data. Anything added or changed since then is removed."
        confirmLabel="Reset sample data"
        onConfirm={async () => {
          const wasReset = await onResetDemoData();
          if (wasReset) setUsers(DEMO_USERS);
          return wasReset;
        }}
      />
    </div>
  );
};
