import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PosterCard, type EventSummary } from './poster-card';

const MOCK_EVENT: EventSummary = {
  id: '22222222-2222-2222-2222-222222222222',
  title: 'Arijit Singh Live in Bengaluru',
  slug: 'arijit-singh-bengaluru',
  category: 'CONCERTS',
  genre: 'Bollywood Live',
  language: 'Hindi',
  posterUrl: '/api/v1/assets/posters/concert-arijit.svg',
  status: 'ON_SALE',
  highDemand: true,
  popularityScore: 95,
  nextShowtimeStart: '2026-12-20T14:00:00Z',
  primaryVenueName: 'Bangalore International Exhibition Centre',
  primaryCityName: 'Bengaluru',
  primaryCitySlug: 'bengaluru',
  minPriceMinorUnits: 250000,
  currency: 'INR',
};

describe('PosterCard', () => {
  it('renders INR formatted price, High Demand badge, and triggers favorite toggle', () => {
    const onToggle = vi.fn();
    render(
      <MemoryRouter>
        <PosterCard event={MOCK_EVENT} isFavorited={false} onToggleFavorite={onToggle} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Arijit Singh Live in Bengaluru')).toBeInTheDocument();
    expect(screen.getByText('High Demand')).toBeInTheDocument();
    expect(screen.getByText('₹2,500 onwards')).toBeInTheDocument();

    const favButton = screen.getByRole('button', {
      name: 'Save Arijit Singh Live in Bengaluru to favorites',
    });
    expect(favButton).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(favButton);
    expect(onToggle).toHaveBeenCalledWith(MOCK_EVENT);
  });
});
