const assert = require('node:assert/strict');
const test = require('node:test');
const {
    adminListQuery,
    escapeRegex,
    paginationView,
} = require('../utils/adminPagination');

test('admin list query applies safe defaults and limits', () => {
    assert.deepEqual(adminListQuery({}), {
        page: 1,
        pageSize: 10,
        search: '',
        status: 'all',
        sortBy: 'createdAt',
        sortDirection: 'desc',
    });

    assert.equal(adminListQuery({ page: '-2' }).page, 1);
    assert.equal(adminListQuery({ pageSize: '500' }).pageSize, 10);
    assert.equal(adminListQuery({ status: 'unknown' }).status, 'all');
});

test('admin list query accepts supported filters and sorting', () => {
    const result = adminListQuery({
        page: '2',
        pageSize: '25',
        search: ' ana ',
        status: 'active',
        sortBy: 'email',
        sortDirection: 'asc',
    });

    assert.deepEqual(result, {
        page: 2,
        pageSize: 25,
        search: 'ana',
        status: 'active',
        sortBy: 'email',
        sortDirection: 'asc',
    });
});

test('pagination view preserves filters in navigation links', () => {
    const pagination = paginationView({
        baseUrl: '/admin/users/clients',
        page: 2,
        pageSize: 10,
        totalItems: 25,
        query: { search: 'ana', status: 'active' },
    });

    assert.equal(pagination.totalPages, 3);
    assert.equal(pagination.hasPrevious, true);
    assert.equal(pagination.hasNext, true);
    assert.match(pagination.previousUrl, /page=1/);
    assert.match(pagination.nextUrl, /page=3/);
    assert.match(pagination.nextUrl, /search=ana/);
});

test('search input is escaped before creating a regular expression', () => {
    assert.equal(escapeRegex('ana.*'), 'ana\\.\\*');
});
