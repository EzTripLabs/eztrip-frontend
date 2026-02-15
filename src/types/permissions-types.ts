export type PermissionKey = keyof typeof DEFAULT_PERMISSIONS

export const DEFAULT_PERMISSIONS = {
  'Invitations.InviteOtherParticipants': false,
  'Invitations.AcceptInvitations': false,
  'Events.Add': true,
  'Expenses.Add': true,
  'Tasks.Add': true,
  'Memories.Add': true,
  'Polls.Add': true,
} as const
