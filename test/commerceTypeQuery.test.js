const assert = require('node:assert/strict');
const test = require('node:test');
const {
    commerceTypeApiParams,
    commerceTypeQuery,
} = require('../utils/commerceTypeQuery');

test('commerce type query applies safe defaults', () => {
    assert.deepEqual(commerceTypeQuery({}), {
        page: 1,
        pageSize: 10,
        search: '',
        status: 'all',
        sortBy: 'name',
        sortDirection: 'asc',
    });
});

test('commerce type query accepts supported filters', () => {
    assert.deepEqual(
        commerceTypeQuery({
            page: '3',
            pageSize: '25',
            search: '  restaurante  ',
            status: 'inactive',
            sortBy: 'createdAt',
            sortDirection: 'desc',
        }),
        {
            page: 3,
            pageSize: 25,
            search: 'restaurante',
            status: 'inactive',
            sortBy: 'createdAt',
            sortDirection: 'desc',
        },
    );
});

test('commerce type query rejects unsupported values', () => {
    assert.deepEqual(
        commerceTypeQuery({
            page: '-2',
            pageSize: '500',
            status: 'deleted',
            sortBy: 'password',
            sortDirection: 'sideways',
        }),
        {
            page: 1,
            pageSize: 10,
            search: '',
            status: 'all',
            sortBy: 'name',
            sortDirection: 'asc',
        },
    );
});

test('commerce type API params map status to isActive', () => {
    assert.deepEqual(
        commerceTypeApiParams({
            page: 2,
            pageSize: 10,
            search: 'comida',
            status: 'active',
            sortBy: 'name',
            sortDirection: 'asc',
        }),
        {
            page: 2,
            pageSize: 10,
            search: 'comida',
            isActive: 'true',
            sortBy: 'name',
            sortDirection: 'asc',
        },
    );

    assert.equal(
        commerceTypeApiParams({
            page: 1,
            pageSize: 10,
            search: '',
            status: 'all',
            sortBy: 'name',
            sortDirection: 'asc',
        }).isActive,
        undefined,
    );
});
