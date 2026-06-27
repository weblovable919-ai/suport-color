'use strict';

const { detectColorLevel } = require('./detect');
const { env } = require('./env');
const { hasFlag } = require('./flags');

function createSupportsColor(stream) {
  const level = detectColorLevel(stream);
  if (level === 0) {
    return false;
  }
  return {
    level,
    hasBasic: true,
    has256: level >= 2,
    has16m: level >= 3,
  };
}

const supportsColor = {
  stdout: createSupportsColor(process.stdout),
  stderr: createSupportsColor(process.stderr),
};

module.exports = supportsColor;
module.exports.createSupportsColor = createSupportsColor;
