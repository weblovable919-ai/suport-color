'use strict';

function getEnv(name) {
  return process.env[name];
}

function hasEnv(name) {
  return name in process.env;
}

function isCI() {
  if (hasEnv('CI')) {
    const ciName = getEnv('CI');
    if (ciName === 'true' || ciName === '1' || ciName !== '') {
      return true;
    }
  }

  const ciEnvironments = [
    'TRAVIS',
    'CIRCLECI',
    'GITHUB_ACTIONS',
    'GITLAB_CI',
    'BUILDKITE',
    'DRONE',
    'JENKINS_URL',
    'CODEBUILD_BUILD_ID',
    'TF_BUILD',
  ];

  return ciEnvironments.some(name => hasEnv(name));
}

function getForceColor() {
  if (hasEnv('FORCE_COLOR')) {
    const force = getEnv('FORCE_COLOR');
    if (force === 'true' || force === '') {
      return 1;
    }
    if (force === 'false') {
      return 0;
    }
    const parsed = Math.min(parseInt(force, 10), 3);
    if (parsed >= 0 && parsed <= 3) {
      return parsed;
    }
    return 1;
  }
  return undefined;
}

function hasNoColor() {
  return hasEnv('NO_COLOR');
}

function getColorTerm() {
  return getEnv('COLORTERM');
}

function getTerm() {
  return getEnv('TERM');
}

function getTermProgram() {
  return getEnv('TERM_PROGRAM');
}

function getTermProgramVersion() {
  return getEnv('TERM_PROGRAM_VERSION');
}

module.exports = {
  getEnv,
  hasEnv,
  isCI,
  getForceColor,
  hasNoColor,
  getColorTerm,
  getTerm,
  getTermProgram,
  getTermProgramVersion,
};
