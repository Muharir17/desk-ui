export type ClassValue = string | number | boolean | null | undefined | ClassValue[];
export function cx(...values: ClassValue[]): string;
export function clamp(value: number, min: number, max: number): number;
export function pad2(value: number): string;
export function toISODate(date: Date): string;
export function parseISODate(value: string | Date | null | undefined): Date | null;
export function walk<Node extends { items?: Node[] }>(
  nodes: Node[] | null | undefined,
  visit: (node: Node, level: number, parent: Node | null) => void,
  level?: number,
  parent?: Node | null,
): void;
export function downloadBlob(blob: Blob, filename?: string): void;
