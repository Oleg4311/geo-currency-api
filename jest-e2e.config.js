const base = require('./jest.config');

module.exports = {
  ...base,
  testRegex: '.*\\.e2e-spec\\.ts$',
  testTimeout: 30000,
};
