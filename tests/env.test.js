'use strict';

describe('env module', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  function loadEnv() {
    return require('../src/env');
  }

  describe('getEnv', () => {
    it('should return the value of an existing env variable', () => {
      process.env.TEST_VAR = 'hello';
      const { getEnv } = loadEnv();
      expect(getEnv('TEST_VAR')).toBe('hello');
    });

    it('should return undefined for a non-existing env variable', () => {
      delete process.env.TEST_VAR;
      const { getEnv } = loadEnv();
      expect(getEnv('TEST_VAR')).toBeUndefined();
    });
  });

  describe('hasEnv', () => {
    it('should return true when variable exists', () => {
      process.env.MY_VAR = '';
      const { hasEnv } = loadEnv();
      expect(hasEnv('MY_VAR')).toBe(true);
    });

    it('should return false when variable does not exist', () => {
      delete process.env.MY_VAR;
      const { hasEnv } = loadEnv();
      expect(hasEnv('MY_VAR')).toBe(false);
    });
  });

  describe('isCI', () => {
    it('should return true when CI=true', () => {
      process.env.CI = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when CI=1', () => {
      process.env.CI = '1';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when CI is non-empty string', () => {
      process.env.CI = 'github';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when TRAVIS is set', () => {
      delete process.env.CI;
      process.env.TRAVIS = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when CIRCLECI is set', () => {
      delete process.env.CI;
      process.env.CIRCLECI = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when GITHUB_ACTIONS is set', () => {
      delete process.env.CI;
      process.env.GITHUB_ACTIONS = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when GITLAB_CI is set', () => {
      delete process.env.CI;
      process.env.GITLAB_CI = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when BUILDKITE is set', () => {
      delete process.env.CI;
      process.env.BUILDKITE = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when DRONE is set', () => {
      delete process.env.CI;
      process.env.DRONE = 'true';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when JENKINS_URL is set', () => {
      delete process.env.CI;
      process.env.JENKINS_URL = 'http://jenkins.local';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when CODEBUILD_BUILD_ID is set', () => {
      delete process.env.CI;
      process.env.CODEBUILD_BUILD_ID = 'build-123';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return true when TF_BUILD is set', () => {
      delete process.env.CI;
      process.env.TF_BUILD = 'True';
      const { isCI } = loadEnv();
      expect(isCI()).toBe(true);
    });

    it('should return false when no CI variables are set', () => {
      delete process.env.CI;
      delete process.env.TRAVIS;
      delete process.env.CIRCLECI;
      delete process.env.GITHUB_ACTIONS;
      delete process.env.GITLAB_CI;
      delete process.env.BUILDKITE;
      delete process.env.DRONE;
      delete process.env.JENKINS_URL;
      delete process.env.CODEBUILD_BUILD_ID;
      delete process.env.TF_BUILD;
      const { isCI } = loadEnv();
      expect(isCI()).toBe(false);
    });
  });

  describe('getForceColor', () => {
    it('should return undefined when FORCE_COLOR is not set', () => {
      delete process.env.FORCE_COLOR;
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBeUndefined();
    });

    it('should return 1 when FORCE_COLOR=true', () => {
      process.env.FORCE_COLOR = 'true';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(1);
    });

    it('should return 1 when FORCE_COLOR is empty string', () => {
      process.env.FORCE_COLOR = '';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(1);
    });

    it('should return 0 when FORCE_COLOR=false', () => {
      process.env.FORCE_COLOR = 'false';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(0);
    });

    it('should return 0 when FORCE_COLOR=0', () => {
      process.env.FORCE_COLOR = '0';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(0);
    });

    it('should return 1 when FORCE_COLOR=1', () => {
      process.env.FORCE_COLOR = '1';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(1);
    });

    it('should return 2 when FORCE_COLOR=2', () => {
      process.env.FORCE_COLOR = '2';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(2);
    });

    it('should return 3 when FORCE_COLOR=3', () => {
      process.env.FORCE_COLOR = '3';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(3);
    });

    it('should cap at 3 when FORCE_COLOR=9', () => {
      process.env.FORCE_COLOR = '9';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(3);
    });

    it('should return 1 for non-parseable value', () => {
      process.env.FORCE_COLOR = 'xyz';
      const { getForceColor } = loadEnv();
      expect(getForceColor()).toBe(1);
    });
  });

  describe('hasNoColor', () => {
    it('should return true when NO_COLOR is set', () => {
      process.env.NO_COLOR = '';
      const { hasNoColor } = loadEnv();
      expect(hasNoColor()).toBe(true);
    });

    it('should return false when NO_COLOR is not set', () => {
      delete process.env.NO_COLOR;
      const { hasNoColor } = loadEnv();
      expect(hasNoColor()).toBe(false);
    });
  });

  describe('getColorTerm', () => {
    it('should return COLORTERM value', () => {
      process.env.COLORTERM = 'truecolor';
      const { getColorTerm } = loadEnv();
      expect(getColorTerm()).toBe('truecolor');
    });

    it('should return undefined when not set', () => {
      delete process.env.COLORTERM;
      const { getColorTerm } = loadEnv();
      expect(getColorTerm()).toBeUndefined();
    });
  });

  describe('getTerm', () => {
    it('should return TERM value', () => {
      process.env.TERM = 'xterm-256color';
      const { getTerm } = loadEnv();
      expect(getTerm()).toBe('xterm-256color');
    });

    it('should return undefined when not set', () => {
      delete process.env.TERM;
      const { getTerm } = loadEnv();
      expect(getTerm()).toBeUndefined();
    });
  });

  describe('getTermProgram', () => {
    it('should return TERM_PROGRAM value', () => {
      process.env.TERM_PROGRAM = 'iTerm.app';
      const { getTermProgram } = loadEnv();
      expect(getTermProgram()).toBe('iTerm.app');
    });

    it('should return undefined when not set', () => {
      delete process.env.TERM_PROGRAM;
      const { getTermProgram } = loadEnv();
      expect(getTermProgram()).toBeUndefined();
    });
  });

  describe('getTermProgramVersion', () => {
    it('should return TERM_PROGRAM_VERSION value', () => {
      process.env.TERM_PROGRAM_VERSION = '3.4.1';
      const { getTermProgramVersion } = loadEnv();
      expect(getTermProgramVersion()).toBe('3.4.1');
    });

    it('should return undefined when not set', () => {
      delete process.env.TERM_PROGRAM_VERSION;
      const { getTermProgramVersion } = loadEnv();
      expect(getTermProgramVersion()).toBeUndefined();
    });
  });
});
