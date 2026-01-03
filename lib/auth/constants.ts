import { UserRole } from '../db/models';

export const ROLES = UserRole;

export const ROLE_PERMISSIONS = {
  [UserRole.OWNER]: {
    canViewAllFinancials: true,
    canApproveCharges: true,
    canManageBuilding: true,
    canManageUsers: true,
    canViewAuditLogs: true,
    canCreateInvoices: true,
    canRecordPayments: true,
    canManageComplaints: true,
  },
  [UserRole.MANAGER]: {
    canViewAllFinancials: true,
    canApproveCharges: false,
    canManageBuilding: false,
    canManageUsers: true,
    canViewAuditLogs: false,
    canCreateInvoices: true,
    canRecordPayments: true,
    canManageComplaints: true,
  },
  [UserRole.RESIDENT]: {
    canViewAllFinancials: false,
    canApproveCharges: false,
    canManageBuilding: false,
    canManageUsers: false,
    canViewAuditLogs: false,
    canCreateInvoices: false,
    canRecordPayments: false,
    canManageComplaints: false,
  },
  [UserRole.VENDOR]: {
    canViewAllFinancials: false,
    canApproveCharges: false,
    canManageBuilding: false,
    canManageUsers: false,
    canViewAuditLogs: false,
    canCreateInvoices: false,
    canRecordPayments: false,
    canManageComplaints: false,
  },
};

export function hasPermission(role: UserRole, permission: keyof typeof ROLE_PERMISSIONS[UserRole]): boolean {
  return ROLE_PERMISSIONS[role]?.[permission] ?? false;
}
