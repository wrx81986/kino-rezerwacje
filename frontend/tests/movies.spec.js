
import { test, expect } from '@playwright/test';

test('Użytkownik może dodać, edytować i usunąć film', async ({ page }) => {
  let movies = [
    {
      id: 1,
      title: 'Interstellar',
      genre: 'Sci-Fi',
      duration: 169,
      rating: 8.7,
      description: 'Film testowy'
    }
  ];

  let nextId = 2;

  // Symulacja backendu i bazy danych
  await page.route('http://localhost:3000/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();

    if (url.pathname === '/api/movies' && method === 'GET') {
      await route.fulfill({ json: movies });
      return;
    }

    if (url.pathname === '/api/movies' && method === 'POST') {
      const newMovie = {
        ...request.postDataJSON(),
        id: nextId++,
        description: 'Film dodany w teście'
      };

      movies.push(newMovie);

      await route.fulfill({
        status: 201,
        json: newMovie
      });
      return;
    }

    const movieId = Number(url.pathname.split('/').pop());

    if (url.pathname.startsWith('/api/movies/') && method === 'PUT') {
      const updatedData = request.postDataJSON();

      movies = movies.map((movie) =>
        movie.id === movieId
          ? { ...movie, ...updatedData }
          : movie
      );

      const updatedMovie = movies.find((movie) => movie.id === movieId);

      await route.fulfill({ json: updatedMovie });
      return;
    }

    if (url.pathname.startsWith('/api/movies/') && method === 'DELETE') {
      const deletedMovie = movies.find((movie) => movie.id === movieId);

      movies = movies.filter((movie) => movie.id !== movieId);

      await route.fulfill({
        json: {
          message: 'Film został usunięty',
          movie: deletedMovie
        }
      });
      return;
    }

    await route.fulfill({ status: 404, json: { error: 'Nie znaleziono' } });
  });

  // 1. Otwarcie aplikacji i sprawdzenie repertuaru
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Interstellar' })).toBeVisible();

  // 2. Dodanie filmu
  await page.locator('input').nth(0).fill('Test Playwright');
  await page.locator('input').nth(1).fill('Sci-Fi');
  await page.locator('input').nth(2).fill('120');
  await page.locator('input').nth(3).fill('8.5');

  await page.getByRole('button', { name: 'Dodaj film' }).click();

  await expect(page.getByRole('heading', { name: 'Test Playwright' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Film został dodany.');

  // 3. Edycja filmu
  const movieCard = page.locator('.movie-card').filter({
    has: page.getByRole('heading', { name: 'Test Playwright' })
  });

  await movieCard.getByRole('button', { name: 'Edytuj' }).click();

  await expect(page.getByRole('heading', { name: 'Edytuj film' })).toBeVisible();

  await page.locator('input').nth(0).fill('Film po edycji');

  await page.getByRole('button', { name: 'Zapisz zmiany' }).click();

  await expect(page.getByRole('heading', { name: 'Film po edycji' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Film został zaktualizowany.');

  // 4. Usunięcie filmu
  page.once('dialog', (dialog) => dialog.accept());

  const editedMovieCard = page.locator('.movie-card').filter({
    has: page.getByRole('heading', { name: 'Film po edycji' })
  });

  await editedMovieCard.getByRole('button', { name: 'Usuń' }).click();

  await expect(page.getByRole('heading', { name: 'Film po edycji' })).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('Film został usunięty.');
});
