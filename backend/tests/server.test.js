
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const pool = require('../db');

test('API odpowiada poprawnie na żądania HTTP', async (t) => {
    const server = app.listen(0);

    await new Promise((resolve) => server.once('listening', resolve));

    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => {
            if (error) reject(error);
            else resolve();
        });
    }));

    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const movie = {
        id: 99,
        title: 'Testowy film',
        genre: 'Sci-Fi',
        duration: 120,
        rating: 8.5
    };

    async function withQueryStub(queryFunction, callback) {
        const originalQuery = pool.query;
        pool.query = queryFunction;

        try {
            await callback();
        } finally {
            pool.query = originalQuery;
        }
    }

    await t.test('GET /health zwraca status 200 i potwierdza połączenie z bazą', async () => {
        await withQueryStub(
            async () => ({ rows: [{ '?column?': 1 }] }),
            async () => {
                const response = await fetch(`${baseUrl}/health`);
                const data = await response.json();

                assert.equal(response.status, 200);
                assert.equal(data.status, 'ok');
                assert.equal(data.database, 'connected');
            }
        );
    });

    await t.test('GET /health zwraca status 503 przy awarii bazy danych', async () => {
        await withQueryStub(
            async () => {
                throw new Error('Database connection failed');
            },
            async () => {
                const response = await fetch(`${baseUrl}/health`);
                const data = await response.json();

                assert.equal(response.status, 503);
                assert.equal(data.status, 'error');
                assert.equal(data.database, 'disconnected');
            }
        );
    });

    await t.test('GET / zwraca status 200 i poprawny nagłówek JSON', async () => {
        const response = await fetch(`${baseUrl}/`, {
            headers: { Origin: 'http://localhost:5173' }
        });

        const data = await response.json();

        assert.equal(response.status, 200);
        assert.equal(data.message, 'Cinema API działa poprawnie!');
        assert.match(response.headers.get('content-type'), /application\/json/);
        assert.equal(
            response.headers.get('access-control-allow-origin'),
            'http://localhost:5173'
        );
    });

    await t.test('GET /api/movies zwraca listę filmów', async () => {
        await withQueryStub(
            async () => ({ rows: [movie] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies`);
                const data = await response.json();

                assert.equal(response.status, 200);
                assert.equal(data.length, 1);
                assert.equal(data[0].title, movie.title);
            }
        );
    });

    await t.test('GET /api/movies/:id zwraca szczegóły filmu', async () => {
        await withQueryStub(
            async () => ({ rows: [movie] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/99`);
                const data = await response.json();

                assert.equal(response.status, 200);
                assert.equal(data.id, 99);
                assert.equal(data.title, movie.title);
            }
        );
    });

    await t.test('GET /api/movies/:id zwraca 400 dla nieprawidłowego ID', async () => {
        const response = await fetch(`${baseUrl}/api/movies/abc`);
        const data = await response.json();

        assert.equal(response.status, 400);
        assert.equal(data.error, 'Nieprawidłowe ID filmu');
    });

    await t.test('GET /api/movies/:id zwraca 404, gdy film nie istnieje', async () => {
        await withQueryStub(
            async () => ({ rows: [] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/999`);
                const data = await response.json();

                assert.equal(response.status, 404);
                assert.equal(data.error, 'Nie znaleziono filmu');
            }
        );
    });

    await t.test('POST /api/movies dodaje film i zwraca status 201', async () => {
        await withQueryStub(
            async () => ({ rows: [movie] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(movie)
                });

                const data = await response.json();

                assert.equal(response.status, 201);
                assert.equal(data.title, movie.title);
            }
        );
    });

    await t.test('POST /api/movies zwraca 400 dla nieprawidłowych danych', async () => {
        const response = await fetch(`${baseUrl}/api/movies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: '',
                genre: '',
                duration: -1,
                rating: 15
            })
        });

        const data = await response.json();

        assert.equal(response.status, 400);
        assert.equal(data.error, 'Nieprawidłowe dane filmu');
    });

    await t.test('PUT /api/movies/:id aktualizuje film', async () => {
        await withQueryStub(
            async () => ({
                rows: [{ ...movie, title: 'Zaktualizowany film' }]
            }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/99`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...movie,
                        title: 'Zaktualizowany film'
                    })
                });

                const data = await response.json();

                assert.equal(response.status, 200);
                assert.equal(data.title, 'Zaktualizowany film');
            }
        );
    });

    await t.test('PUT /api/movies/:id zwraca 400 dla nieprawidłowego ID', async () => {
        const response = await fetch(`${baseUrl}/api/movies/abc`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(movie)
        });

        const data = await response.json();

        assert.equal(response.status, 400);
        assert.equal(data.error, 'Nieprawidłowe ID filmu');
    });

    await t.test('PUT /api/movies/:id zwraca 404, gdy film nie istnieje', async () => {
        await withQueryStub(
            async () => ({ rows: [] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/999`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(movie)
                });

                const data = await response.json();

                assert.equal(response.status, 404);
                assert.equal(data.error, 'Nie znaleziono filmu');
            }
        );
    });

    await t.test('DELETE /api/movies/:id usuwa film', async () => {
        await withQueryStub(
            async () => ({ rows: [movie] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/99`, {
                    method: 'DELETE'
                });

                const data = await response.json();

                assert.equal(response.status, 200);
                assert.equal(data.message, 'Film został usunięty');
                assert.equal(data.movie.id, 99);
            }
        );
    });

    await t.test('DELETE /api/movies/:id zwraca 400 dla nieprawidłowego ID', async () => {
        const response = await fetch(`${baseUrl}/api/movies/abc`, {
            method: 'DELETE'
        });

        const data = await response.json();

        assert.equal(response.status, 400);
        assert.equal(data.error, 'Nieprawidłowe ID filmu');
    });

    await t.test('DELETE /api/movies/:id zwraca 404, gdy film nie istnieje', async () => {
        await withQueryStub(
            async () => ({ rows: [] }),
            async () => {
                const response = await fetch(`${baseUrl}/api/movies/999`, {
                    method: 'DELETE'
                });

                const data = await response.json();

                assert.equal(response.status, 404);
                assert.equal(data.error, 'Nie znaleziono filmu');
            }
        );
    });

    await t.test('Nieznany adres zwraca status 404', async () => {
        const response = await fetch(`${baseUrl}/nieistniejacy-adres`);
        const data = await response.json();

        assert.equal(response.status, 404);
        assert.equal(data.error, 'Nie znaleziono takiego adresu API');
    });

    await t.test('Nieprawidłowy JSON zwraca status 400', async () => {
        const response = await fetch(`${baseUrl}/api/movies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{"title":'
        });

        const data = await response.json();

        assert.equal(response.status, 400);
        assert.equal(data.error, 'Nieprawidłowy format JSON');
    });
});
