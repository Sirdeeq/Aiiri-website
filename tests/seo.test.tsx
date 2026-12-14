import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRouter } from '@/routes/AppRouter';

describe('AAIRI search metadata', () => {
  it('sets the homepage title, description, keywords, and canonical for crawlers', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRouter />
      </MemoryRouter>,
    );

    await screen.findByRole(
      'heading',
      { name: /Connecting Capital\. Recognising Leadership\. Transforming Agriculture\./i },
      { timeout: 10000 },
    );

    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toMatch(
      /aairi\.africa|agribusiness/i,
    );
    expect(document.querySelector('meta[name="keywords"]')?.getAttribute('content')).toMatch(/AAIRI/i);
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://www.aairi.africa/',
    );
    expect(document.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(
      'https://www.aairi.africa/',
    );
  });
});
