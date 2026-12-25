// Shared homepage styles, so buttons, spacing and headings match from section to section.
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
export const focusOnLight = `${focus} focus-visible:outline-blue-600`;
export const focusOnDark = `${focus} focus-visible:outline-blue-300`;

export const wrap = 'mx-auto w-full max-w-6xl';
export const section = 'px-4 py-16 sm:px-6 md:py-20';
export const h2 = 'text-balance text-3xl font-semibold leading-tight tracking-tight md:text-4xl';
export const eyebrow = 'text-sm font-semibold';

const button = 'inline-flex min-h-[48px] items-center justify-center rounded-lg px-6 text-base font-semibold transition-colors duration-150';
export const primaryButton = `${button} bg-blue-600 text-white hover:bg-blue-700`;
export const secondaryButton = `${button} border border-slate-300 bg-white text-ink hover:border-ink`;
export const textLink = 'inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline';
