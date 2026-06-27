'use strict';

/**
 * ANSI color support detection for terminal applications.
 *
 * Detects terminal color support level:
 *   0 = no color
 *   1 = 16 colors (basic)
 *   2 = 256 colors
 *   3 = 16 million colors (true color)
 */

const COLOR_LEVEL = {
  NONE: 0,
  BASIC: 1,
  COLORS_256: 2,
  TRUE_COLOR: 3,
};

/**
 * Custom error class for color detection failures.
 */
class ColorDetectionError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'ColorDetectionError';
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

/**
 * Safely read an environment variable. Returns undefined if the variable
 * is not set. Throws ColorDetectionError if process.env is inaccessible.
 */
function getEnv(name) {
  if (typeof process === 'undefined' || process === null) {
    throw new ColorDetectionError(
      `Cannot read environment variable "${name}": process is not defined`
    );
  }
  if (typeof process.env !== 'object' || process.env === null) {
    throw new ColorDetectionError(
      `Cannot read environment variable "${name}": process.env is not accessible`
    );
  }
  return process.env[name];
}

/**
 * Parse the FORCE_COLOR environment variable.
 * Returns a color level (0-3) or null if FORCE_COLOR is not set.
 * Throws ColorDetectionError if FORCE_COLOR has an invalid value.
 */
function parseForcedColor() {
  const forceColor = getEnv('FORCE_COLOR');
  if (forceColor === undefined) {
    return null;
  }

  // FORCE_COLOR with no value or empty string means force basic color
  if (forceColor === '' || forceColor === 'true') {
    return COLOR_LEVEL.BASIC;
  }

  if (forceColor === 'false') {
    return COLOR_LEVEL.NONE;
  }

  const level = parseInt(forceColor, 10);
  if (Number.isNaN(level) || level < 0 || level > 3) {
    throw new ColorDetectionError(
      `Invalid FORCE_COLOR value: "${forceColor}". Expected 0, 1, 2, 3, "true", "false", or empty string.`
    );
  }

  return level;
}

/**
 * Check if NO_COLOR is set (see https://no-color.org/).
 * Returns true if color should be disabled.
 */
function isNoColor() {
  const noColor = getEnv('NO_COLOR');
  // NO_COLOR spec: if the variable exists (any value including empty), disable color
  return noColor !== undefined;
}

/**
 * Detect if running in a known CI environment.
 */
function isCI() {
  return (
    getEnv('CI') !== undefined ||
    getEnv('CONTINUOUS_INTEGRATION') !== undefined ||
    getEnv('GITHUB_ACTIONS') !== undefined ||
    getEnv('GITLAB_CI') !== undefined ||
    getEnv('CIRCLECI') !== undefined ||
    getEnv('TRAVIS') !== undefined ||
    getEnv('BUILDKITE') !== undefined ||
    getEnv('JENKINS_URL') !== undefined
  );
}

/**
 * Check if the given stream is a TTY.
 * Returns false if the stream is null/undefined or not a TTY.
 * Throws ColorDetectionError if isTTY check fails unexpectedly.
 */
function streamIsTTY(stream) {
  if (stream === null || stream === undefined) {
    return false;
  }

  try {
    return Boolean(stream.isTTY);
  } catch (err) {
    throw new ColorDetectionError(
      'Failed to check stream TTY status',
      err
    );
  }
}

/**
 * Get the color depth reported by the stream, if available.
 * Returns null if the stream doesn't support getColorDepth.
 * Throws ColorDetectionError if getColorDepth throws.
 */
function getStreamColorDepth(stream) {
  if (stream === null || stream === undefined) {
    return null;
  }

  if (typeof stream.getColorDepth !== 'function') {
    return null;
  }

  try {
    return stream.getColorDepth();
  } catch (err) {
    throw new ColorDetectionError(
      'stream.getColorDepth() threw an unexpected error',
      err
    );
  }
}

/**
 * Detect color level from the TERM environment variable.
 */
function detectFromTerm() {
  const term = getEnv('TERM');
  if (term === undefined || term === 'dumb') {
    return COLOR_LEVEL.NONE;
  }

  // True color terminals
  if (
    term === 'xterm-truecolor' ||
    term === 'xterm-direct'
  ) {
    return COLOR_LEVEL.TRUE_COLOR;
  }

  // 256-color terminals
  if (
    term === 'xterm-256color' ||
    term === 'screen-256color' ||
    term === 'tmux-256color' ||
    (typeof term === 'string' && term.endsWith('-256color'))
  ) {
    return COLOR_LEVEL.COLORS_256;
  }

  // Basic color terminals
  if (
    term === 'xterm' ||
    term === 'screen' ||
    term === 'tmux' ||
    term === 'vt100' ||
    term === 'vt220' ||
    term === 'linux' ||
    term === 'ansi' ||
    term === 'cygwin' ||
    (typeof term === 'string' && term.startsWith('xterm'))
  ) {
    return COLOR_LEVEL.BASIC;
  }

  return COLOR_LEVEL.NONE;
}

/**
 * Detect color support on Windows.
 * Returns a color level or null if not on Windows.
 */
function detectWindows() {
  if (typeof process === 'undefined' || process === null) {
    return null;
  }

  if (process.platform !== 'win32') {
    return null;
  }

  // Windows 10 build 14931+ supports true color in conhost
  // Windows 10 build 10586+ supports 256 colors
  let osRelease;
  try {
    osRelease = require('os').release();
  } catch (err) {
    throw new ColorDetectionError(
      'Failed to read OS release on Windows platform',
      err
    );
  }

  const parts = osRelease.split('.');
  const major = parseInt(parts[0], 10);
  const build = parseInt(parts[2], 10);

  if (Number.isNaN(major) || Number.isNaN(build)) {
    // Cannot determine Windows version; fall back to basic color
    return COLOR_LEVEL.BASIC;
  }

  if (major >= 10 && build >= 14931) {
    return COLOR_LEVEL.TRUE_COLOR;
  }

  if (major >= 10 && build >= 10586) {
    return COLOR_LEVEL.COLORS_256;
  }

  return COLOR_LEVEL.BASIC;
}

/**
 * Detect color support from COLORTERM environment variable.
 */
function detectFromColorterm() {
  const colorterm = getEnv('COLORTERM');
  if (colorterm === undefined) {
    return null;
  }

  if (colorterm === 'truecolor' || colorterm === '24bit') {
    return COLOR_LEVEL.TRUE_COLOR;
  }

  // Any other COLORTERM value indicates at least basic support
  return COLOR_LEVEL.BASIC;
}

/**
 * Detect the color support level for a given stream.
 *
 * @param {object} [stream=process.stdout] - The output stream to check.
 * @param {object} [options] - Options object.
 * @param {boolean} [options.sniffFlags=true] - Whether to check NO_COLOR/FORCE_COLOR.
 * @returns {{ level: number, hasBasic: boolean, has256: boolean, hasTrueColor: boolean }}
 * @throws {ColorDetectionError} If color detection fails due to an unexpected error.
 */
function detectColorSupport(stream, options) {
  const opts = options || {};
  const sniffFlags = opts.sniffFlags !== false;

  // Resolve stream - default to process.stdout
  if (stream === undefined) {
    if (typeof process === 'undefined' || process === null) {
      throw new ColorDetectionError(
        'Cannot detect color support: process is not defined and no stream was provided'
      );
    }
    stream = process.stdout;
  }

  // Check FORCE_COLOR first (highest priority override)
  if (sniffFlags) {
    const forced = parseForcedColor();
    if (forced !== null) {
      return buildResult(forced);
    }

    // Check NO_COLOR (disables all color)
    if (isNoColor()) {
      return buildResult(COLOR_LEVEL.NONE);
    }
  }

  // If stream is not a TTY and not forced, no color
  if (!streamIsTTY(stream)) {
    return buildResult(COLOR_LEVEL.NONE);
  }

  // Try stream.getColorDepth() if available (Node.js 9.9+)
  const colorDepth = getStreamColorDepth(stream);
  if (colorDepth !== null) {
    if (colorDepth >= 16777216) {
      return buildResult(COLOR_LEVEL.TRUE_COLOR);
    }
    if (colorDepth >= 256) {
      return buildResult(COLOR_LEVEL.COLORS_256);
    }
    if (colorDepth >= 16) {
      return buildResult(COLOR_LEVEL.BASIC);
    }
    return buildResult(COLOR_LEVEL.NONE);
  }

  // Check COLORTERM
  const colortermLevel = detectFromColorterm();
  if (colortermLevel !== null) {
    return buildResult(colortermLevel);
  }

  // Windows-specific detection
  const windowsLevel = detectWindows();
  if (windowsLevel !== null) {
    return buildResult(windowsLevel);
  }

  // CI environments typically support basic color
  if (isCI()) {
    // Some CI services support more
    if (getEnv('GITHUB_ACTIONS') !== undefined) {
      return buildResult(COLOR_LEVEL.TRUE_COLOR);
    }
    return buildResult(COLOR_LEVEL.BASIC);
  }

  // Check TERM_PROGRAM
  const termProgram = getEnv('TERM_PROGRAM');
  if (termProgram !== undefined) {
    if (termProgram === 'iTerm.app') {
      const version = getEnv('TERM_PROGRAM_VERSION');
      if (version !== undefined) {
        const major = parseInt(version.split('.')[0], 10);
        if (!Number.isNaN(major) && major >= 3) {
          return buildResult(COLOR_LEVEL.TRUE_COLOR);
        }
      }
      return buildResult(COLOR_LEVEL.COLORS_256);
    }
    if (termProgram === 'Apple_Terminal') {
      return buildResult(COLOR_LEVEL.COLORS_256);
    }
    if (termProgram === 'Hyper') {
      return buildResult(COLOR_LEVEL.TRUE_COLOR);
    }
  }

  // Fall back to TERM-based detection
  return buildResult(detectFromTerm());
}

/**
 * Build a standardized result object from a color level.
 */
function buildResult(level) {
  return {
    level,
    hasBasic: level >= COLOR_LEVEL.BASIC,
    has256: level >= COLOR_LEVEL.COLORS_256,
    hasTrueColor: level >= COLOR_LEVEL.TRUE_COLOR,
  };
}

/**
 * Create a color support detector bound to a specific stream.
 *
 * @param {object} stream - The output stream.
 * @param {object} [options] - Options passed to detectColorSupport.
 * @returns {{ level: number, hasBasic: boolean, has256: boolean, hasTrueColor: boolean }}
 * @throws {ColorDetectionError} If detection fails.
 */
function createSupportsColor(stream, options) {
  return detectColorSupport(stream, options);
}

// Pre-compute stdout and stderr support, propagating any errors
let stdout;
let stderr;

try {
  stdout = detectColorSupport(
    typeof process !== 'undefined' && process !== null ? process.stdout : undefined
  );
} catch (err) {
  if (err instanceof ColorDetectionError) {
    throw err;
  }
  throw new ColorDetectionError(
    'Unexpected error detecting stdout color support',
    err
  );
}

try {
  stderr = detectColorSupport(
    typeof process !== 'undefined' && process !== null ? process.stderr : undefined
  );
} catch (err) {
  if (err instanceof ColorDetectionError) {
    throw err;
  }
  throw new ColorDetectionError(
    'Unexpected error detecting stderr color support',
    err
  );
}

module.exports = {
  stdout,
  stderr,
  detectColorSupport,
  createSupportsColor,
  ColorDetectionError,
  COLOR_LEVEL,
};
