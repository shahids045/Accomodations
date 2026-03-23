import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import PropertyCard from '@/components/properties/property-card';

describe('PropertyCard', () => {
  it('renders property name', () => {
    render(
      <PropertyCard
        id="1"
        name="Test Property"
        description="Test description"
        city="New York"
        country="USA"
        rating={4.5}
      />,
    );

    expect(screen.getByText('Test Property')).toBeInTheDocument();
  });

  it('displays location correctly', () => {
    render(
      <PropertyCard
        id="1"
        name="Test Property"
        description="Test description"
        city="Paris"
        country="France"
        rating={4.8}
      />,
    );

    expect(screen.getByText(/Paris, France/)).toBeInTheDocument();
  });

  it('shows rating when provided', () => {
    render(
      <PropertyCard
        id="1"
        name="Test Property"
        description="Test description"
        city="London"
        country="UK"
        rating={4.7}
      />,
    );

    expect(screen.getByText('4.7')).toBeInTheDocument();
  });
});
