export interface FirebasePlaceholder {
  isConfigured: false;
  reason: string;
}

export const firebasePlaceholder: FirebasePlaceholder = {
  isConfigured: false,
  reason: 'Firebase SDK and credentials are intentionally not connected in Phase 3.',
};
