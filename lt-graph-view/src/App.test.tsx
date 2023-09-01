import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
	it('renders component', async () => {
		render(<App />);
		const titleElement = await screen.findByText(/React Force Graph Tests/i);
		expect(titleElement).toBeInTheDocument();
	});
});
