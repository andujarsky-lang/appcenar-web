const assert = require('node:assert/strict');
const test = require('node:test');
const { homeForRole } = require('../utils/roleHome');

test('authenticated users are redirected to their role home', () => {
    assert.equal(homeForRole('Admin'), '/admin/dashboard');
    assert.equal(homeForRole('Client'), '/client/home');
    assert.equal(homeForRole('Commerce'), '/commerce/home');
    assert.equal(homeForRole('Delivery'), '/delivery/home');
    assert.equal(homeForRole('Unknown'), null);
});
