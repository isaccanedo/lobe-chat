import { describe, expect, it } from 'vitest';

import { BaseDataModel } from '@/types/meta';

import { filterWithKeywords } from './filter';

describe('filterWithKeywords', () => {
  const data: Record<string, BaseDataModel> = {
    '1': {
      id: '1',
      createdAt: 0,
      updatedAt: 0,
      meta: {
        title: 'hello world',
        description: 'test case',
        tags: ['a', 'b'],
      },
    },
    '2': {
      id: '2',
      createdAt: 0,
      updatedAt: 0,
      meta: {
        title: 'goodbye',
        description: 'hello world',
        tags: ['c', 'd'],
      },
    },
  };

  it('should return an empty object if map is empty', () => {
    const result = filterWithKeywords({}, 'hello');
    expect(result).toEqual({});
  });

  it('should return the original map if keywords is empty', () => {
    const result = filterWithKeywords(data, '');
    expect(result).toEqual(data);
  });

  it('should treat whitespace-only keywords as a search term (not empty)', () => {
    // The function only checks for empty string, so whitespace is treated as a search keyword
    const result = filterWithKeywords(data, '   ');
    expect(result).toEqual({});
  });

  it('should filter items by title keyword', () => {
    const result = filterWithKeywords(data, 'goodbye');
    expect(result).toEqual({
      '2': data['2'],
    });
  });

  it('should filter items by description keyword', () => {
    const result = filterWithKeywords(data, 'test case');
    expect(result).toEqual({
      '1': data['1'],
    });
  });

  it('should filter items by tags keyword', () => {
    const result = filterWithKeywords(data, 'a');
    expect(result).toEqual({
      '1': data['1'],
    });
  });

  it('should perform case-insensitive search', () => {
    const result = filterWithKeywords(data, 'HELLO');
    expect(Object.keys(result)).toHaveLength(2);
  });

  it('should match multiple items when keyword appears in multiple entries', () => {
    const result = filterWithKeywords(data, 'hello');
    expect(Object.keys(result)).toHaveLength(2);
  });

  it('should return empty object when no items match the keyword', () => {
    const result = filterWithKeywords(data, 'nonexistent');
    expect(result).toEqual({});
  });

  it('should consider extraSearchStr in addition to title, description and tags', () => {
    const extraSearchStr = (item: BaseDataModel) => item.meta.avatar || '';
    const extendedData: Record<string, BaseDataModel> = {
      a: {
        id: 'a',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          title: 'hello world',
          description: 'test case',
          tags: ['a', 'b'],
          avatar: 'xxx',
        },
      },
      b: {
        id: 'b',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          title: 'goodbye',
          description: 'hello world',
          tags: ['c', 'd'],
          avatar: 'yyy',
        },
      },
    };

    const result = filterWithKeywords(extendedData, 'yyy', extraSearchStr);
    expect(result).toEqual({
      b: extendedData['b'],
    });
  });

  it('should handle extraSearchStr returning an array of strings', () => {
    // extraSearchStr returns an array; verify array elements are joined and searched
    const arrayData: Record<string, BaseDataModel> = {
      a: {
        id: 'a',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          title: 'alpha',
          description: 'alpha desc',
        },
      },
      b: {
        id: 'b',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          title: 'beta',
          description: 'beta desc',
        },
      },
    };
    // Return authors as an array; 'author-x' only exists in the extra search string
    const extraSearchStr = (item: BaseDataModel): string[] => {
      if (item.id === 'a') return ['author-x', 'alpha'];
      return ['author-y', 'beta'];
    };
    const result = filterWithKeywords(arrayData, 'author-x', extraSearchStr);
    expect(result).toEqual({
      a: arrayData['a'],
    });
  });

  it('should handle items with missing optional meta fields', () => {
    const sparseData: Record<string, BaseDataModel> = {
      x: {
        id: 'x',
        createdAt: 0,
        updatedAt: 0,
        meta: {},
      },
    };
    const result = filterWithKeywords(sparseData, 'anything');
    expect(result).toEqual({});
  });

  it('should handle items with only title set', () => {
    const titleOnlyData: Record<string, BaseDataModel> = {
      t1: {
        id: 't1',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          title: 'unique title',
        },
      },
    };
    const result = filterWithKeywords(titleOnlyData, 'unique');
    expect(result).toEqual({
      t1: titleOnlyData['t1'],
    });
  });

  it('should handle items with only tags set', () => {
    const tagsOnlyData: Record<string, BaseDataModel> = {
      tg1: {
        id: 'tg1',
        createdAt: 0,
        updatedAt: 0,
        meta: {
          tags: ['important', 'urgent'],
        },
      },
    };
    const result = filterWithKeywords(tagsOnlyData, 'urgent');
    expect(result).toEqual({
      tg1: tagsOnlyData['tg1'],
    });
  });

  it('should handle partial keyword matching', () => {
    const result = filterWithKeywords(data, 'wor');
    expect(Object.keys(result)).toHaveLength(2);
  });

  it('should preserve original map keys in the result', () => {
    const result = filterWithKeywords(data, 'hello');
    expect(Object.keys(result).sort()).toEqual(['1', '2']);
  });
});
