'use strict';

describe('flags module', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function loadFlags() {
    return require('../src/flags');
  }

  describe('hasFlag', () => {
    it('should detect a long flag in argv', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color', ['node', 'app', '--color'])).toBe(true);
    });

    it('should return false when flag is not present', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color', ['node', 'app', '--verbose'])).toBe(false);
    });

    it('should detect a short flag', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('v', ['node', 'app', '-v'])).toBe(true);
    });

    it('should not detect flag after --', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color', ['node', 'app', '--', '--color'])).toBe(false);
    });

    it('should detect flag before --', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color', ['node', 'app', '--color', '--', '--other'])).toBe(true);
    });

    it('should handle flag with prefix already included', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('--color', ['node', 'app', '--color'])).toBe(true);
    });

    it('should handle flag starting with -', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('-v', ['node', 'app', '-v'])).toBe(true);
    });

    it('should use process.argv as default when no argv provided', () => {
      const originalArgv = process.argv;
      process.argv = ['node', 'app', '--test-flag'];
      const { hasFlag } = loadFlags();
      expect(hasFlag('test-flag')).toBe(true);
      process.argv = originalArgv;
    });

    it('should detect flags with = in them', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color=true', ['node', 'app', '--color=true'])).toBe(true);
    });

    it('should return false for empty argv', () => {
      const { hasFlag } = loadFlags();
      expect(hasFlag('color', [])).toBe(false);
    });
  });

  describe('getFlag', () => {
    it('should return the value following the flag', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('port', ['node', 'app', '--port', '3000'])).toBe('3000');
    });

    it('should return true when flag exists but has no value', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('verbose', ['node', 'app', '--verbose'])).toBe(true);
    });

    it('should return undefined when flag is not present', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('port', ['node', 'app', '--verbose'])).toBeUndefined();
    });

    it('should return true if next arg starts with -', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('verbose', ['node', 'app', '--verbose', '--other'])).toBe(true);
    });

    it('should use process.argv as default when no argv provided', () => {
      const originalArgv = process.argv;
      process.argv = ['node', 'app', '--port', '8080'];
      const { getFlag } = loadFlags();
      expect(getFlag('port')).toBe('8080');
      process.argv = originalArgv;
    });

    it('should handle short flags', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('p', ['node', 'app', '-p', '3000'])).toBe('3000');
    });

    it('should handle flag with prefix', () => {
      const { getFlag } = loadFlags();
      expect(getFlag('--port', ['node', 'app', '--port', '3000'])).toBe('3000');
    });
  });
});
