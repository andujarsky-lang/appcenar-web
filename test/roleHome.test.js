const assert = require('node:assert/strict');
const test = require('node:test');
const { homeForRole } = require('../utils/roleHome');

test('authenticated users are redirected to their role home', () => {
    assert.equal(homeForRole('Admin'), '/admin/dashboard');
    assert.equal(homeForRole('Client'), '/client/home');
    assert.equal(homeForRole('Commerce'), '/');
    assert.equal(homeForRole('Delivery'), '/');
    assert.equal(homeForRole('Unknown'), '/');
});
