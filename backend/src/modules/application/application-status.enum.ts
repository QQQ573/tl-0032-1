export enum ApplicationStatus {
  DRAFT = 'draft',
  PENDING_QUARANTINE = 'pending_quarantine',
  PENDING_APPROVAL = 'pending_approval',
  IN_TRANSIT = 'in_transit',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

export const StatusTransition: Record<ApplicationStatus, ApplicationStatus[]> = {
  [ApplicationStatus.DRAFT]: [
    ApplicationStatus.PENDING_QUARANTINE,
  ],
  [ApplicationStatus.PENDING_QUARANTINE]: [
    ApplicationStatus.PENDING_APPROVAL,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.PENDING_APPROVAL]: [
    ApplicationStatus.IN_TRANSIT,
    ApplicationStatus.REJECTED,
  ],
  [ApplicationStatus.IN_TRANSIT]: [
    ApplicationStatus.COMPLETED,
  ],
  [ApplicationStatus.COMPLETED]: [],
  [ApplicationStatus.REJECTED]: [],
};
