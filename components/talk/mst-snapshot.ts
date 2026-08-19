import { getSnapshot, isStateTreeNode } from 'mobx-state-tree';

export function toPlain<T>(value: unknown): T {
  if (isStateTreeNode(value)) {
    return getSnapshot(value) as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => toPlain(item)) as T;
  }

  if (value && typeof value === 'object') {
    return JSON.parse(JSON.stringify(value)) as T;
  }

  return value as T;
}

export function toPlainList<T>(value: unknown): T[] {
  if (!value) return [];
  return toPlain<T[]>(Array.from(value as ArrayLike<unknown>));
}
