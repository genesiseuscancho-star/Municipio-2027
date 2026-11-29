/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Maps each payload in security_spec.md to the rule assertions in firestore.rules.
 */

export interface DirtyDozenCheck {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_AUDIT: DirtyDozenCheck[] = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof',
    collection: 'news',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() -> hasVerifiedEmail() -> request.auth.token.email_verified == true'
  },
  {
    id: 2,
    name: 'Shadow Field Injection on News',
    collection: 'news',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidNews() -> data.keys().hasOnly([...])'
  },
  {
    id: 3,
    name: 'Public PII Scraping on Suggestions',
    collection: 'suggestions',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()'
  },
  {
    id: 4,
    name: 'Public PII Scraping on Inquiries',
    collection: 'inquiries',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()'
  },
  {
    id: 5,
    name: 'Public Enumeration of Proposal Tracking',
    collection: 'proposalTracking',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if isAdmin()'
  },
  {
    id: 6,
    name: 'Pre-approved Suggestion Status Forgery',
    collection: 'suggestions',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: "incoming().status == 'recibido' && incoming().adminResponse == ''"
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    collection: 'suggestions',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time && incoming().updatedAt == request.time'
  },
  {
    id: 8,
    name: 'ID Poisoning with Special Characters or >128 chars',
    collection: 'news',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: "isValidId(id) -> id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$')"
  },
  {
    id: 9,
    name: 'Resource Exhaustion (>2000 char description)',
    collection: 'suggestions',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidSuggestion() -> data.description.size() <= 2000'
  },
  {
    id: 10,
    name: 'Orphan Poll Vote on Non-Existent Poll',
    collection: 'pollVotes',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'exists(/databases/$(database)/documents/polls/$(incoming().pollId))'
  },
  {
    id: 11,
    name: 'Out-of-Bounds Poll Option Index',
    collection: 'pollVotes',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().optionIndex < get(.../polls/$(incoming().pollId)).data.options.size()'
  },
  {
    id: 12,
    name: 'Privilege Escalation on AuthorizedAdmins',
    collection: 'authorizedAdmins',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'allow create: if isAdmin()'
  }
];
