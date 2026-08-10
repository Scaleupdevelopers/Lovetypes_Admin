import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the admin login screen', () => {
  render(<App />);
  expect(screen.getByText(/Sign in to continue/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /enter dashboard/i })).toBeInTheDocument();
});
