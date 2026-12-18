import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

afterEach(() => {
  jest.restoreAllMocks();
});

test('loads initial chicken recipes and supports searching', async () => {
  const mockFetch = jest.spyOn(global, 'fetch')
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        hits: [
          {
            recipe: {
              uri: 'recipe-1',
              label: 'Lemon Herb Chicken',
              calories: 420.4,
              image: 'https://example.com/chicken.jpg',
            },
          },
        ],
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        hits: [
          {
            recipe: {
              uri: 'recipe-2',
              label: 'Tomato Pasta',
              calories: 510.7,
              image: 'https://example.com/pasta.jpg',
            },
          },
        ],
      }),
    });

  render(<App />);

  expect(await screen.findByText('Lemon Herb Chicken')).toBeInTheDocument();
  expect(screen.getByText('420 kcal')).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/search recipes/i), {
    target: { value: 'pasta' },
  });
  fireEvent.click(screen.getByRole('button', { name: /search/i }));

  await waitFor(() => {
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
  expect(mockFetch.mock.calls[1][0]).toContain('q=pasta');
  expect(await screen.findByText('Tomato Pasta')).toBeInTheDocument();
});

test('displays an error alert when the recipe API fails', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValueOnce({
    ok: false,
    status: 500,
  });

  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent(/unable to load recipes/i);
});
