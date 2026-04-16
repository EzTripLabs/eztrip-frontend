export type PermissionKey = keyof typeof DEFAULT_PERMISSIONS

export const DEFAULT_PERMISSIONS = {
  'TripSettings.Manage': false,
  'Participants.Manage': false,
  'Participants.ManagePermissions': false,
  'Invitations.InviteOtherParticipants': false,
  'Invitations.AcceptInvitations': false,
  'Events.Add': true,
  'Expenses.Add': true,
  'Tasks.Add': true,
  'Memories.Add': true,
  'Polls.Add': true,
} as const

export const DEFAULT_PERMISSIONS_KEYS = Object.keys(DEFAULT_PERMISSIONS) as PermissionKey[]
export type Permission = { module: PermissionKey; value: string }

export type PermissionRecord = Record<PermissionKey, string>
