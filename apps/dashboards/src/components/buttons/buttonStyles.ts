export const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-10 text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

export const BUTTON_PRIMARY = `${BUTTON_BASE} bg-[#F37021] text-white hover:bg-[#d95f14] focus-visible:ring-[#F37021]`;

export const BUTTON_SECONDARY = `${BUTTON_BASE} border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 focus-visible:ring-neutral-400 dark:border-neutral-700 dark:bg-black dark:text-neutral-200 dark:hover:bg-neutral-900 dark:focus-visible:ring-neutral-500`;

export const BUTTON_DANGER = `${BUTTON_BASE} bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600`;
