import { describe, expect, it } from 'vitest';

import { merge } from './merge';

describe('merge', () => {
  it('should merge two simple objects', () => {
    const target = { a: 1, b: 2 };
    const source = { b: 3, c: 4 };
    const result = merge(target, source);
    expect(result).toEqual({ a: 1, b: 3, c: 4 });
  });

  it('should return an empty object when both inputs are empty', () => {
    const result = merge({}, {});
    expect(result).toEqual({});
  });

  it('should handle target with properties and empty source', () => {
    const target = { a: 1, b: 2 };
    const result = merge(target, {});
    expect(result).toEqual({ a: 1, b: 2 });
  });

  it('should handle empty target with source properties', () => {
    const source = { a: 1, b: 2 };
    const result = merge({}, source);
    expect(result).toEqual({ a: 1, b: 2 });
  });

  it('should deeply merge nested objects', () => {
    const target = { a: { b: 1, c: 2 }, d: 3 };
    const source = { a: { c: 4, e: 5 } };
    const result = merge(target, source);
    expect(result).toEqual({ a: { b: 1, c: 4, e: 5 }, d: 3 });
  });

  it('should replace arrays instead of concatenating them', () => {
    const target = { items: [1, 2, 3] };
    const source = { items: [4, 5] };
    const result = merge(target, source);
    expect(result).toEqual({ items: [4, 5] });
  });

  it('should replace arrays even when source is shorter', () => {
    const target = { items: [1, 2, 3, 4, 5] };
    const source = { items: [6] };
    const result = merge(target, source);
    expect(result).toEqual({ items: [6] });
  });

  it('should handle nested objects with arrays', () => {
    const target = { config: { tags: ['a', 'b'], name: 'test' } };
    const source = { config: { tags: ['c'] } };
    const result = merge(target, source);
    expect(result).toEqual({ config: { tags: ['c'], name: 'test' } });
  });

  it('should handle null values in source', () => {
    const target = { a: 1, b: 2 };
    const source = { a: null, c: 3 };
    const result = merge(target, source);
    expect(result).toEqual({ a: null, b: 2, c: 3 });
  });

  it('should handle undefined values in source', () => {
    const target = { a: 1, b: 2 };
    const source = { a: undefined, c: 3 };
    const result = merge(target, source);
    expect(result).toEqual({ a: 1, b: 2, c: 3 });
  });

  it('should handle boolean values', () => {
    const target = { enabled: true, visible: false };
    const source = { enabled: false };
    const result = merge(target, source);
    expect(result).toEqual({ enabled: false, visible: false });
  });

  it('should handle number values including zero', () => {
    const target = { count: 5, total: 10 };
    const source = { count: 0 };
    const result = merge(target, source);
    expect(result).toEqual({ count: 0, total: 10 });
  });

  it('should handle string values', () => {
    const target = { name: 'old', title: 'hello' };
    const source = { name: 'new' };
    const result = merge(target, source);
    expect(result).toEqual({ name: 'new', title: 'hello' });
  });

  it('should handle deeply nested structures', () => {
    const target = {
      level1: {
        level2: {
          level3: { value: 'old', keep: true },
        },
      },
    };
    const source = {
      level1: {
        level2: {
          level3: { value: 'new' },
        },
      },
    };
    const result = merge(target, source);
    expect(result).toEqual({
      level1: {
        level2: {
          level3: { value: 'new', keep: true },
        },
      },
    });
  });

  it('should not mutate the original target object', () => {
    const target = { a: 1, b: { c: 2 } };
    const source = { b: { d: 3 } };
    const result = merge(target, source);
    expect(target).toEqual({ a: 1, b: { c: 2 } });
    expect(result).toEqual({ a: 1, b: { c: 2, d: 3 } });
  });

  it('should handle multiple levels of array replacement', () => {
    const target = {
      outer: {
        inner: {
          list: [1, 2, 3],
        },
      },
    };
    const source = {
      outer: {
        inner: {
          list: [4, 5],
        },
      },
    };
    const result = merge(target, source);
    expect(result).toEqual({
      outer: {
        inner: {
          list: [4, 5],
        },
      },
    });
  });
});
