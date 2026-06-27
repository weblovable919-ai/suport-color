'use strict';

const { hasFlag, getFlag } = require('./flags');
const {
  getForceColor,
  hasNoColor,
  getColorTerm,
  getTerm,
  getTermProgram,
  getTermProgramVersion,
  isCI,
} = require('./env');

/**
 * Detect the color support level for a given stream.
 *
 * Levels:
 *   0 - No color support
 *   1 - Basic color (16 colors)
 *   2 - 256 colors
 *   3 - True color (16 million colors)
 *
 * @param {object} stream - The output stream (e.g. process.stdout)
 * @returns {number} The color support level (0-3)
 */
function detectColorLevel(stream) {
  // Check --no-color flag
  if (hasFlag('no-color') || hasFlag('no-colors') || hasFlag('color=false') || hasFlag('color=never')) {
    return 0;
  }

  // Check --color flag
  if (hasFlag('color=16m') || hasFlag('color=full') || hasFlag('color=truecolor')) {
    return 3;
  }

  if (hasFlag('color=256')) {
    return 2;
  }

  if (hasFlag('color') || hasFlag('colors') || hasFlag('color=true') || hasFlag('color=always')) {
    return 1;
  }

  // Check FORCE_COLOR env
  const forceColor = getForceColor();
  if (forceColor !== undefined) {
    return forceColor;
  }

  // Check NO_COLOR env
  if (hasNoColor()) {
    return 0;
  }

  // Check if stream is a TTY
  if (stream && !isTTY(stream)) {
    return 0;
  }

  // Windows console detection
  if (process.platform === 'win32') {
    return detectWindows();
  }

  // CI environment detection
  if (isCI()) {
    return detectCI();
  }

  // COLORTERM env
  const colorTerm = getColorTerm();
  if (colorTerm === 'truecolor' || colorTerm === '24bit') {
    return 3;
  }

  // TERM_PROGRAM detection
  const termProgram = getTermProgram();
  if (termProgram) {
    const level = detectTermProgram(termProgram);
    if (level !== undefined) {
      return level;
    }
  }

  // TERM detection
  const term = getTerm();
  if (term) {
    return detectTerm(term);
  }

  // COLORTERM fallback
  if (colorTerm) {
    return 1;
  }

  return 0;
}

function isTTY(stream) {
  return stream && typeof stream.isTTY !== 'undefined' && stream.isTTY;
}

function detectWindows() {
  const osRelease = require('os').release().split('.');
  // Windows 10 build 10586+ supports 256 colors
  // Windows 10 build 14931+ supports true color
  if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 14931) {
    return 3;
  }
  if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586) {
    return 2;
  }
  return 1;
}

function detectCI() {
  const { hasEnv } = require('./env');

  if (hasEnv('GITHUB_ACTIONS') || hasEnv('GITEA_ACTIONS')) {
    return 3;
  }

  const ci256 = [
    'TRAVIS',
    'CIRCLECI',
    'BUILDKITE',
    'DRONE',
    'GITLAB_CI',
  ];

  if (ci256.some(name => hasEnv(name))) {
    return 2;
  }

  return 1;
}

function detectTermProgram(termProgram) {
  const version = getTermProgramVersion();

  switch (termProgram) {
    case 'iTerm.app': {
      if (version) {
        const major = parseInt(version.split('.')[0], 10);
        if (major >= 3) {
          return 3;
        }
      }
      return 2;
    }
    case 'Apple_Terminal':
      return 2;
    case 'Hyper':
      return 3;
    case 'vscode':
      return 3;
    default:
      return undefined;
  }
}

function detectTerm(term) {
  if (term === 'dumb') {
    return 0;
  }

  if (/^xterm-256(color)?/i.test(term)) {
    return 2;
  }

  if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(term)) {
    return 1;
  }

  return 0;
}

module.exports = {
  detectColorLevel,
  isTTY,
  detectWindows,
  detectCI,
  detectTermProgram,
  detectTerm,
};
