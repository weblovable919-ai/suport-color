'use strict';

describe('detect module', () => {
  const originalEnv = process.env;
  const originalArgv = process.argv;
  const originalPlatform = process.platform;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    process.argv = ['node', 'test'];
    // Clean up color-related env vars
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
    delete process.env.GITEA_ACTIONS;
  });

  afterAll(() => {
    process.env = originalEnv;
    process.argv = originalArgv;
  });

  function loadDetect() {
    return require('../src/detect');
  }

  function mockStream(isTTY) {
    return { isTTY };
  }

  describe('detectColorLevel', () => {
    describe('CLI flags', () => {
      it('should return 0 for --no-color flag', () => {
        process.argv = ['node', 'app', '--no-color'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 0 for --no-colors flag', () => {
        process.argv = ['node', 'app', '--no-colors'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 0 for --color=false flag', () => {
        process.argv = ['node', 'app', '--color=false'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 0 for --color=never flag', () => {
        process.argv = ['node', 'app', '--color=never'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 3 for --color=16m flag', () => {
        process.argv = ['node', 'app', '--color=16m'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 3 for --color=full flag', () => {
        process.argv = ['node', 'app', '--color=full'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 3 for --color=truecolor flag', () => {
        process.argv = ['node', 'app', '--color=truecolor'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 2 for --color=256 flag', () => {
        process.argv = ['node', 'app', '--color=256'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 1 for --color flag', () => {
        process.argv = ['node', 'app', '--color'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for --colors flag', () => {
        process.argv = ['node', 'app', '--colors'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for --color=true flag', () => {
        process.argv = ['node', 'app', '--color=true'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for --color=always flag', () => {
        process.argv = ['node', 'app', '--color=always'];
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });
    });

    describe('FORCE_COLOR env', () => {
      it('should respect FORCE_COLOR=0', () => {
        process.env.FORCE_COLOR = '0';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should respect FORCE_COLOR=1', () => {
        process.env.FORCE_COLOR = '1';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should respect FORCE_COLOR=2', () => {
        process.env.FORCE_COLOR = '2';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should respect FORCE_COLOR=3', () => {
        process.env.FORCE_COLOR = '3';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });
    });

    describe('NO_COLOR env', () => {
      it('should return 0 when NO_COLOR is set', () => {
        process.env.NO_COLOR = '';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 0 when NO_COLOR has a value', () => {
        process.env.NO_COLOR = '1';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });
    });

    describe('TTY detection', () => {
      it('should return 0 for non-TTY stream', () => {
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(false))).toBe(0);
      });

      it('should return 0 for stream without isTTY property', () => {
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel({})).toBe(0);
      });

      it('should return 0 for null stream', () => {
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(null)).toBe(0);
      });
    });

    describe('COLORTERM env', () => {
      it('should return 3 for COLORTERM=truecolor', () => {
        process.env.COLORTERM = 'truecolor';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 3 for COLORTERM=24bit', () => {
        process.env.COLORTERM = '24bit';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 1 for unknown COLORTERM value', () => {
        process.env.COLORTERM = 'yes';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });
    });

    describe('TERM_PROGRAM detection', () => {
      it('should return 3 for iTerm.app v3+', () => {
        process.env.TERM_PROGRAM = 'iTerm.app';
        process.env.TERM_PROGRAM_VERSION = '3.4.1';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 2 for iTerm.app v2', () => {
        process.env.TERM_PROGRAM = 'iTerm.app';
        process.env.TERM_PROGRAM_VERSION = '2.9.0';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for iTerm.app without version', () => {
        process.env.TERM_PROGRAM = 'iTerm.app';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for Apple_Terminal', () => {
        process.env.TERM_PROGRAM = 'Apple_Terminal';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 3 for Hyper', () => {
        process.env.TERM_PROGRAM = 'Hyper';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 3 for vscode', () => {
        process.env.TERM_PROGRAM = 'vscode';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });
    });

    describe('TERM detection', () => {
      it('should return 2 for xterm-256color', () => {
        process.env.TERM = 'xterm-256color';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for xterm-256', () => {
        process.env.TERM = 'xterm-256';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 1 for xterm', () => {
        process.env.TERM = 'xterm';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for screen', () => {
        process.env.TERM = 'screen';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for vt100', () => {
        process.env.TERM = 'vt100';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for rxvt', () => {
        process.env.TERM = 'rxvt';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for linux', () => {
        process.env.TERM = 'linux';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 1 for ansi', () => {
        process.env.TERM = 'ansi';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });

      it('should return 0 for dumb terminal', () => {
        process.env.TERM = 'dumb';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });

      it('should return 0 for unknown terminal', () => {
        process.env.TERM = 'unknown-term';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });
    });

    describe('CI detection', () => {
      it('should return 3 for GITHUB_ACTIONS', () => {
        process.env.CI = 'true';
        process.env.GITHUB_ACTIONS = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 3 for GITEA_ACTIONS', () => {
        process.env.CI = 'true';
        process.env.GITEA_ACTIONS = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(3);
      });

      it('should return 2 for TRAVIS', () => {
        process.env.TRAVIS = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for CIRCLECI', () => {
        process.env.CIRCLECI = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for BUILDKITE', () => {
        process.env.BUILDKITE = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for DRONE', () => {
        process.env.DRONE = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 2 for GITLAB_CI', () => {
        process.env.GITLAB_CI = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(2);
      });

      it('should return 1 for generic CI environment', () => {
        process.env.CI = 'true';
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(1);
      });
    });

    describe('default behavior', () => {
      it('should return 0 when no indicators are present on TTY', () => {
        const { detectColorLevel } = loadDetect();
        expect(detectColorLevel(mockStream(true))).toBe(0);
      });
    });
  });

  describe('isTTY', () => {
    it('should return true for TTY stream', () => {
      const { isTTY } = loadDetect();
      expect(isTTY({ isTTY: true })).toBe(true);
    });

    it('should return false for non-TTY stream', () => {
      const { isTTY } = loadDetect();
      expect(isTTY({ isTTY: false })).toBe(false);
    });

    it('should return falsy for null', () => {
      const { isTTY } = loadDetect();
      expect(isTTY(null)).toBeFalsy();
    });

    it('should return falsy for undefined', () => {
      const { isTTY } = loadDetect();
      expect(isTTY(undefined)).toBeFalsy();
    });

    it('should return false for stream without isTTY', () => {
      const { isTTY } = loadDetect();
      expect(isTTY({})).toBe(false);
    });
  });

  describe('detectTermProgram', () => {
    it('should return undefined for unknown programs', () => {
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('UnknownApp')).toBeUndefined();
    });

    it('should return 3 for iTerm.app with version 3+', () => {
      process.env.TERM_PROGRAM_VERSION = '3.0.0';
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('iTerm.app')).toBe(3);
    });

    it('should return 2 for iTerm.app with version 2', () => {
      process.env.TERM_PROGRAM_VERSION = '2.5.0';
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('iTerm.app')).toBe(2);
    });

    it('should return 2 for iTerm.app without version', () => {
      delete process.env.TERM_PROGRAM_VERSION;
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('iTerm.app')).toBe(2);
    });

    it('should return 2 for Apple_Terminal', () => {
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('Apple_Terminal')).toBe(2);
    });

    it('should return 3 for Hyper', () => {
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('Hyper')).toBe(3);
    });

    it('should return 3 for vscode', () => {
      const { detectTermProgram } = loadDetect();
      expect(detectTermProgram('vscode')).toBe(3);
    });
  });

  describe('detectTerm', () => {
    it('should return 0 for dumb terminal', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('dumb')).toBe(0);
    });

    it('should return 2 for xterm-256color', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('xterm-256color')).toBe(2);
    });

    it('should return 2 for xterm-256', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('xterm-256')).toBe(2);
    });

    it('should return 1 for xterm', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('xterm')).toBe(1);
    });

    it('should return 1 for screen', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('screen')).toBe(1);
    });

    it('should return 1 for vt100', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('vt100')).toBe(1);
    });

    it('should return 1 for vt220', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('vt220')).toBe(1);
    });

    it('should return 1 for rxvt', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('rxvt')).toBe(1);
    });

    it('should return 1 for color', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('color')).toBe(1);
    });

    it('should return 1 for ansi', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('ansi')).toBe(1);
    });

    it('should return 1 for cygwin', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('cygwin')).toBe(1);
    });

    it('should return 1 for linux', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('linux')).toBe(1);
    });

    it('should return 0 for unknown terminal', () => {
      const { detectTerm } = loadDetect();
      expect(detectTerm('something-else')).toBe(0);
    });
  });

  describe('detectWindows', () => {
    it('should return 3 for Windows 10 build 14931+', () => {
      jest.mock('os', () => ({ release: () => '10.0.14931' }));
      const { detectWindows } = loadDetect();
      expect(detectWindows()).toBe(3);
    });

    it('should return 2 for Windows 10 build 10586+', () => {
      jest.mock('os', () => ({ release: () => '10.0.10586' }));
      jest.resetModules();
      jest.mock('os', () => ({ release: () => '10.0.10586' }));
      const { detectWindows } = require('../src/detect');
      expect(detectWindows()).toBe(2);
    });

    it('should return 1 for older Windows', () => {
      jest.resetModules();
      jest.mock('os', () => ({ release: () => '6.1.7601' }));
      const { detectWindows } = require('../src/detect');
      expect(detectWindows()).toBe(1);
    });
  });

  describe('detectCI', () => {
    it('should return 3 for GitHub Actions', () => {
      process.env.GITHUB_ACTIONS = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(3);
    });

    it('should return 3 for Gitea Actions', () => {
      process.env.GITEA_ACTIONS = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(3);
    });

    it('should return 2 for Travis CI', () => {
      process.env.TRAVIS = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(2);
    });

    it('should return 2 for CircleCI', () => {
      process.env.CIRCLECI = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(2);
    });

    it('should return 2 for Buildkite', () => {
      process.env.BUILDKITE = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(2);
    });

    it('should return 2 for Drone', () => {
      process.env.DRONE = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(2);
    });

    it('should return 2 for GitLab CI', () => {
      process.env.GITLAB_CI = 'true';
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(2);
    });

    it('should return 1 for unknown CI', () => {
      const { detectCI } = loadDetect();
      expect(detectCI()).toBe(1);
    });
  });
});
