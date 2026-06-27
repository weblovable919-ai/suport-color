'use strict';

function hasFlag(flag, argv) {
  const args = argv || process.argv;
  const prefix = flag.startsWith('-') ? '' : (flag.length === 1 ? '-' : '--');
  const position = args.indexOf(prefix + flag);
  const terminatorPosition = args.indexOf('--');

  return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
}

function getFlag(flag, argv) {
  const args = argv || process.argv;
  const prefix = flag.startsWith('-') ? '' : (flag.length === 1 ? '-' : '--');
  const position = args.indexOf(prefix + flag);

  if (position === -1) {
    return undefined;
  }

  const nextArg = args[position + 1];
  if (nextArg && !nextArg.startsWith('-')) {
    return nextArg;
  }

  return true;
}

module.exports = {
  hasFlag,
  getFlag,
};
