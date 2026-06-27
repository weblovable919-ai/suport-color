'use strict';

describe('index module', () => {
  const originalEnv = process.env;
  const originalArgv = process.argv;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    process.argv = ['node', 'test'];
    // Clean environment
    delete process.env.FORCE_COLOR;
    delete process.env.NO_COLOR;
    delete process.env.COLORTERM;
    delete process.env.TERM;
    delete process.env.TERM_PROGRAM;
    delete process.env.TERM_PROGRAM_VERSION;
    delete process.env.CI;
    delete process.env.TRAVIS;
    delete process.env.CIRCLECI;
    delete process.env.GITHUB_ACTIONS;
    delete process.env.GITLAB_CI;
    delete process.env.BUILDKITE;
    delete process.env.DRONE;
  });

  afterAll(() => {
    process.env = originalEnv;
    process.argv = originalArgv;
  });

  describe('createSupportsColor', () => {
    it('should return false when color level is 0', () => {
      process.env.NO_COLOR = '';
      const { createSupportsColor } = require('../src/index');
      const result = createSupportsColor({ isTTY: true });
      expect(result).toBe(false);
    });

    it('should return object with level 1 for basic color', () => {
      process.env.FORCE_COLOR = '1';
      const { createSupportsColor } = require('../src/index');
      const result = createSupportsColor({ isTTY: true });
      expect(result).toEqual({
        level: 1,
        hasBasic: true,
        has256: false,
        has16m: false,
      });
    });

    it('should return object with level 2 for 256 colors', () => {
      process.env.FORCE_COLOR = '2';
      const { createSupportsColor } = require('../src/index');
      const result = createSupportsColor({ isTTY: true });
      expect(result).toEqual({
        level: 2,
        hasBasic: true,
        has256: true,
        has16m: false,
      });
    });

    it('should return object with level 3 for true color', () => {
      process.env.FORCE_COLOR = '3';
      const { createSupportsColor } = require('../src/index');
      const result = createSupportsColor({ isTTY: true });
      expect(result).toEqual({
        level: 3,
        hasBasic: true,
        has256: true,
        has16m: true,
      });
    });

    it('should return false for non-TTY stream without FORCE_COLOR', () => {
      const { createSupportsColor } = require('../src/index');
      const result = createSupportsColor({ isTTY: false });
      expect(result).toBe(false);
    });
  });

  describe('module exports', () => {
    it('should export stdout and stderr properties', () => {
      const supportsColor = require('../src/index');
      expect(supportsColor).toHaveProperty('stdout');
      expect(supportsColor).toHaveProperty('stderr');
    });

    it('should export createSupportsColor function', () => {
      const supportsColor = require('../src/index');
      expect(typeof supportsColor.createSupportsColor).toBe('function');
    });

    it('stdout should be false or object with correct shape', () => {
      const supportsColor = require('../src/index');
      if (supportsColor.stdout !== false) {
        expect(supportsColor.stdout).toHaveProperty('level');
        expect(supportsColor.stdout).toHaveProperty('hasBasic');
        expect(supportsColor.stdout).toHaveProperty('has256');
        expect(supportsColor.stdout).toHaveProperty('has16m');
        expect(typeof supportsColor.stdout.level).toBe('number');
        expect(supportsColor.stdout.level).toBeGreaterThanOrEqual(1);
        expect(supportsColor.stdout.level).toBeLessThanOrEqual(3);
      }
    });

    it('stderr should be false or object with correct shape', () => {
      const supportsColor = require('../src/index');
      if (supportsColor.stderr !== false) {
        expect(supportsColor.stderr).toHaveProperty('level');
        expect(supportsColor.stderr).toHaveProperty('hasBasic');
        expect(supportsColor.stderr).toHaveProperty('has256');
        expect(supportsColor.stderr).toHaveProperty('has16m');
        expect(typeof supportsColor.stderr.level).toBe('number');
        expect(supportsColor.stderr.level).toBeGreaterThanOrEqual(1);
        expect(supportsColor.stderr.level).toBeLessThanOrEqual(3);
      }
    });
  });
});
