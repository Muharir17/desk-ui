import type * as React from 'react';
import type {
  DeskUIIntlLocale,
  DeskUILocale,
  DeskUILocaleContextValue,
  DeskUILocaleKey,
  DeskUILocaleMessages,
  DeskUIThemeDefinition,
  DeskUITranslateParams,
} from './index.js';

export {
  DeskUIProvider, useDeskUI, useContextMenu, useDialog, useMessage, THEMES,
} from './index.js';
export type {
  DeskUIProviderProps, DeskUIContextValue, DeskUILocale, DeskUITheme,
  DialogAPI, DialogOptions, MessageOptions,
} from './index.js';

export const DEFAULT_LOCALE: 'id';
export const SUPPORTED_LOCALES: readonly ['id', 'en'];
export const INTL_LOCALES: Readonly<Record<DeskUILocale, DeskUIIntlLocale>>;
export const LOCALES: Readonly<Record<DeskUILocale, DeskUILocaleMessages>>;

export function resolveLocale(locale?: string | null): DeskUILocale;
export function getIntlLocale(locale?: string | null): DeskUIIntlLocale;
export function translate(locale: string | null | undefined, key: DeskUILocaleKey, params?: DeskUITranslateParams): string;
export function getThemes(locale?: string | null): DeskUIThemeDefinition[];
export function formatNumber(value: number | string | null | undefined, locale?: string | null, options?: Intl.NumberFormatOptions): string;
export function formatCompactNumber(value: number | string | null | undefined, locale?: string | null): string;
export function parseLocaleNumber(input: number | string, locale?: string | null): number;
export function formatDate(value: string | Date | null | undefined, locale?: string | null, options?: Intl.DateTimeFormatOptions): string;
export function parseDateInput(input: string | null | undefined, locale?: string | null): string | null;
export function formatMonthYear(year: number, monthIndex: number, locale?: string | null): string;
export function getMonthNames(locale?: string | null, style?: 'long' | 'short' | 'narrow'): string[];
export function getWeekdayNames(locale?: string | null, style?: 'long' | 'short' | 'narrow'): string[];
export function getCalendarWeekdays(locale?: string | null): string[];
export function parseTimeInput(input: string | null | undefined): string | null;
export function formatFileSize(bytes: number, locale?: string | null): string;

export const LocaleContext: React.Context<DeskUILocaleContextValue>;
export interface LocaleProviderProps {
  locale?: DeskUILocale;
  children?: React.ReactNode;
}
export function LocaleProvider(props: LocaleProviderProps): React.JSX.Element;
export function useLocale(): DeskUILocaleContextValue;
