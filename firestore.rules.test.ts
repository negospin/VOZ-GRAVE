/**
 * Security Rules Specification Verification Runner ("Dirty Dozen" Payloads)
 * Intended for execution with @firebase/rules-unit-testing against a Firestore emulator.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Unauthenticated access to attempts',
    auth: null,
    path: '/users/user_1/attempts/att_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email write on user profile',
    auth: { uid: 'user_1', email_verified: false },
    path: '/users/user_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-user attempt list',
    auth: { uid: 'user_2', email_verified: true },
    path: '/users/user_1/attempts',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. UID spoofing on attempt create',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_1',
    payload: { uid: 'user_2' },
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow field injection (isAdmin)',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1',
    payload: { isAdmin: true },
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Document ID poisoning',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/bad.id$999',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Orphaned attempt before user profile exists',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_orphan',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Invalid part enum',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_1',
    payload: { part: 'X' },
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Overall score out of bounds',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_1',
    payload: { evaluation: { overallScore: 15 } },
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Client-forged syncedAt timestamp',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_1',
    payload: { syncedAt: '2020-01-01T00:00:00Z' },
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Downgrade attempt after Analisado por IA',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_ai_done',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Mutate immutable exerciseId/uid on update',
    auth: { uid: 'user_1', email_verified: true },
    path: '/users/user_1/attempts/att_1',
    payload: { uid: 'user_2', exerciseId: 'tampered' },
    operation: 'update',
    expected: 'PERMISSION_DENIED',
  },
] as const;
