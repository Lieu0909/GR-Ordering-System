export const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-10 text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

export const BUTTON_PRIMARY = `${BUTTON_BASE} bg-button-primary text-accent-text hover:bg-button-primary-hover focus-visible:ring-accent`;

export const BUTTON_SECONDARY = `${BUTTON_BASE} border border-button-secondary-border bg-button-secondary text-button-secondary-text hover:bg-button-secondary-hover focus-visible:ring-border`;

export const BUTTON_DANGER = `${BUTTON_BASE} bg-button-danger text-accent-text hover:bg-button-danger-hover focus-visible:ring-error`;
