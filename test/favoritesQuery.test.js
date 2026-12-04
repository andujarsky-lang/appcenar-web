const assert = require('node:assert/strict');
const test = require('node:test');
const {
    favoritesApiParams,
    favoritesQuery,
} = require('../utils/favoritesQuery');

test('favorites query applies safe defaults', () => {
    assert.deepEqual(favoritesQuery({}), {
        page: 1,
        pageSize: 12,
        search: '',
        sortDirection: 'desc',
    });
});

test('favorites query accepts supported values', () => {
    assert.deepEqual(
        favoritesQuery({
            page: '4',
            pageSize: '24',
            search: '  criollo  ',
            sortDirection: 'asc',
        }),
        {
            page: 4,
            pageSize: 24,
            search: 'criollo',
            sortDirection: 'asc',
        },
    );
});

test('favorites query rejects unsupported values', () => {
    assert.deepEqual(
        favoritesQuery({
            page: '0',
            pageSize: '900',
            search: 'x'.repeat(300),
            sortDirection: 'sideways',
        }),
        {
            page: 1,
            pageSize: 12,
            search: 'x'.repeat(100),
            sortDirection: 'desc',
        },
    );
});

test('favorites API params omit an empty search', () => {
    assert.deepEqual(
        favoritesApiParams({
            page: 1,
            pageSize: 12,
            search: '',
            sortDirection: 'desc',
        }),
        {
            page: 1,
            pageSize: 12,
            sortDirection: 'desc',
        },
    );

    assert.deepEqual(
        favoritesApiParams({
            page: 2,
            pageSize: 12,
            search: 'restaurante',
            sortDirection: 'asc',
        }),
        {
            page: 2,
            pageSize: 12,
            search: 'restaurante',
            sortDirection: 'asc',
        },
    );
});
