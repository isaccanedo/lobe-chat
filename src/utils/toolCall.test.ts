import { Md5 } from 'ts-md5';
import { describe, expect, it } from 'vitest';

import { PLUGIN_SCHEMA_API_MD5_PREFIX, PLUGIN_SCHEMA_SEPARATOR } from '@/const/plugin';

import { genToolCallingName } from './toolCall';

describe('genToolCallingName', () => {
  it('should generate a name with default type', () => {
    const result = genToolCallingName('my-plugin', 'getWeather');
    expect(result).toBe(`my-plugin${PLUGIN_SCHEMA_SEPARATOR}getWeather`);
  });

  it('should generate a name with custom type', () => {
    const result = genToolCallingName('my-plugin', 'getWeather', 'custom');
    expect(result).toBe(
      `my-plugin${PLUGIN_SCHEMA_SEPARATOR}getWeather${PLUGIN_SCHEMA_SEPARATOR}custom`,
    );
  });

  it('should not add type suffix when type is default', () => {
    const result = genToolCallingName('my-plugin', 'getWeather', 'default');
    expect(result).toBe(`my-plugin${PLUGIN_SCHEMA_SEPARATOR}getWeather`);
  });

  it('should not add type suffix when type is empty string', () => {
    const result = genToolCallingName('my-plugin', 'getWeather', '');
    expect(result).toBe(`my-plugin${PLUGIN_SCHEMA_SEPARATOR}getWeather`);
  });

  it('should use MD5 hash when name exceeds 64 characters', () => {
    const longIdentifier = 'a'.repeat(30);
    const longName = 'b'.repeat(30);
    const result = genToolCallingName(longIdentifier, longName);

    // Original name: 30 + 4 + 30 = 64 chars, triggers MD5
    const expectedMd5 = PLUGIN_SCHEMA_API_MD5_PREFIX + Md5.hashStr(longName).toString();
    expect(result).toBe(`${longIdentifier}${PLUGIN_SCHEMA_SEPARATOR}${expectedMd5}`);
    // The MD5 fallback shortens the name portion, but total length depends on identifier
    expect(result).toContain(PLUGIN_SCHEMA_API_MD5_PREFIX);
  });

  it('should not use MD5 hash when name is under 64 characters', () => {
    const identifier = 'a'.repeat(20);
    const name = 'b'.repeat(20);
    const result = genToolCallingName(identifier, name);
    expect(result).toBe(`${identifier}${PLUGIN_SCHEMA_SEPARATOR}${name}`);
  });

  it('should handle exactly 63 character names without MD5', () => {
    const identifier = 'a'.repeat(29);
    const name = 'b'.repeat(30);
    // 29 + 4 + 30 = 63
    const result = genToolCallingName(identifier, name);
    expect(result).toBe(`${identifier}${PLUGIN_SCHEMA_SEPARATOR}${name}`);
    expect(result.length).toBe(63);
  });

  it('should use MD5 for exactly 64 character names', () => {
    const identifier = 'a'.repeat(30);
    const name = 'b'.repeat(30);
    // 30 + 4 + 30 = 64
    const result = genToolCallingName(identifier, name);
    const expectedMd5 = PLUGIN_SCHEMA_API_MD5_PREFIX + Md5.hashStr(name).toString();
    expect(result).toBe(`${identifier}${PLUGIN_SCHEMA_SEPARATOR}${expectedMd5}`);
  });

  it('should preserve custom type when using MD5 fallback', () => {
    const longIdentifier = 'a'.repeat(30);
    const longName = 'b'.repeat(30);
    const result = genToolCallingName(longIdentifier, longName, 'custom');

    const expectedMd5 = PLUGIN_SCHEMA_API_MD5_PREFIX + Md5.hashStr(longName).toString();
    expect(result).toBe(
      `${longIdentifier}${PLUGIN_SCHEMA_SEPARATOR}${expectedMd5}${PLUGIN_SCHEMA_SEPARATOR}custom`,
    );
  });

  it('should handle single character inputs', () => {
    const result = genToolCallingName('p', 'f');
    expect(result).toBe(`p${PLUGIN_SCHEMA_SEPARATOR}f`);
  });

  it('should handle special characters in identifier and name', () => {
    const result = genToolCallingName('my-plugin_v2', 'get_weather');
    expect(result).toBe(`my-plugin_v2${PLUGIN_SCHEMA_SEPARATOR}get_weather`);
  });

  it('should produce consistent MD5 hashes for the same input', () => {
    const identifier = 'a'.repeat(30);
    const name = 'b'.repeat(30);
    const result1 = genToolCallingName(identifier, name);
    const result2 = genToolCallingName(identifier, name);
    expect(result1).toBe(result2);
  });

  it('should produce different names for different plugins', () => {
    const result1 = genToolCallingName('plugin-a', 'getWeather');
    const result2 = genToolCallingName('plugin-b', 'getWeather');
    expect(result1).not.toBe(result2);
  });

  it('should produce different names for different methods', () => {
    const result1 = genToolCallingName('my-plugin', 'getWeather');
    const result2 = genToolCallingName('my-plugin', 'getTime');
    expect(result1).not.toBe(result2);
  });

  it('should produce different names for different types', () => {
    const result1 = genToolCallingName('my-plugin', 'getWeather', 'default');
    const result2 = genToolCallingName('my-plugin', 'getWeather', 'custom');
    expect(result1).not.toBe(result2);
  });
});
