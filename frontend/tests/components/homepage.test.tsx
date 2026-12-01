import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { HeroSlider } from '@/features/homepage/components/hero-slider';
import { SiteHeader } from '@/components/layout/site-header';
import { SupportWidget } from '@/features/homepage/components/support-widget';
import { initialHomepage } from '../../../backend/scripts/homepage-content';
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: ReactNode; href: string }) => (
    <a {...props}>{children}</a>
  ),
}));
beforeEach(() => {
  vi.mocked(window.matchMedia).mockImplementation((query) => ({
    matches: query.includes('min-width'),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
});
describe('hero slider', () => {
  it('cycles both directions, wraps, and exposes only active links to interaction', async () => {
    const user = userEvent.setup();
    render(<HeroSlider slides={initialHomepage.slides} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab P Series',
    );
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab A1 mini',
    );
    expect(screen.getAllByRole('link', { name: 'Buy now' })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      '/products/a1-mini',
    );
    expect(
      document.querySelector('.hero-slide[aria-hidden="true"]'),
    ).toHaveAttribute('inert');
  });
  it('supports dots, arrow keys, horizontal swipe, and ignores vertical scrolling', () => {
    render(<HeroSlider slides={initialHomepage.slides} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Show Bambu Lab A1 mini' }),
    );
    const slider = screen.getByRole('region', { name: 'Featured products' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab P Series',
    );
    fireEvent.touchStart(slider, { touches: [{ clientX: 300, clientY: 300 }] });
    fireEvent.touchEnd(slider, {
      changedTouches: [{ clientX: 100, clientY: 310 }],
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    fireEvent.touchStart(slider, { touches: [{ clientX: 200, clientY: 300 }] });
    fireEvent.touchEnd(slider, {
      changedTouches: [{ clientX: 220, clientY: 100 }],
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
  });
  it('autoplays and pauses for hover, keyboard focus, and explicit pause', () => {
    vi.useFakeTimers();
    render(<HeroSlider slides={initialHomepage.slides} />);
    act(() => {
      vi.advanceTimersByTime(6500);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    const slider = screen.getByRole('region', { name: 'Featured products' });
    fireEvent.mouseEnter(slider);
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    fireEvent.mouseLeave(slider);
    fireEvent.focus(slider);
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    fireEvent.blur(slider, { relatedTarget: document.body });
    fireEvent.click(screen.getByRole('button', { name: 'Pause slideshow' }));
    act(() => {
      vi.advanceTimersByTime(15000);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Play slideshow' }));
    act(() => {
      vi.advanceTimersByTime(6500);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'A new dimension',
    );
  });
  it('respects reduced motion and allows manual navigation', () => {
    vi.useFakeTimers();
    vi.mocked(window.matchMedia).mockImplementation((query) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    render(<HeroSlider slides={initialHomepage.slides} />);
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab P Series',
    );
    expect(
      screen.queryByRole('button', { name: 'Pause slideshow' }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bambu Lab R1',
    );
  });
});
describe('navigation and support', () => {
  it('opens every desktop dropdown, closes on Escape/outside click, and preserves real destinations', async () => {
    const user = userEvent.setup();
    render(
      <>
        <SiteHeader items={initialHomepage.navigation} />
        <SupportWidget />
      </>,
    );
    const navigation = screen.getByRole('navigation', {
      name: 'Main navigation',
    });
    for (const item of initialHomepage.navigation.filter(
      (item) => item.children?.length,
    )) {
      const trigger = within(navigation).getByRole('button', {
        name: item.label,
      });
      await user.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const panel = document.getElementById('navigation-' + item.id)!;
      expect(panel).not.toHaveAttribute('hidden');
      for (const link of item.children!)
        expect(
          within(panel)
            .getByText(link.label, { selector: 'strong' })
            .closest('a'),
        ).toHaveAttribute('href', link.href);
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveFocus();
    }
    await user.click(
      within(navigation).getByRole('button', { name: 'Products' }),
    );
    await user.click(document.body);
    expect(
      within(navigation).getByRole('button', { name: 'Products' }),
    ).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'To Buy' })).toHaveAttribute(
      'href',
      '/products',
    );
    expect(
      screen.getByRole('link', { name: 'Your Bambu Lab account' }),
    ).toHaveAttribute('href', '/account');
  });
  it('supports mobile accordion navigation, restores scrolling, and closes on Escape', () => {
    render(<SiteHeader items={initialHomepage.navigation} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    const mobile = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.click(within(mobile).getByRole('button', { name: 'Products' }));
    expect(
      within(mobile).getByRole('link', { name: 'Bambu Lab A1 mini' }),
    ).toHaveAttribute('href', '/products/a1-mini');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(
      screen.getByRole('button', { name: 'Open navigation' }),
    ).toHaveFocus();
  });
  it('switches image menus on hover, dismisses the backdrop, and focuses links from the keyboard', async () => {
    const user = userEvent.setup();
    render(<SiteHeader items={initialHomepage.navigation} />);
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    const products = within(nav).getByRole('button', { name: 'Products' });
    fireEvent.mouseEnter(products.parentElement!);
    await screen.findByRole('heading', { name: 'Consumer 3D Printers' });
    expect(products).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById('navigation-products')!;
    expect(
      within(panel).getByRole('link', { name: 'Compare Models' }),
    ).toHaveAttribute('href', '/compare');
    expect(panel.querySelectorAll('img')).toHaveLength(10);
    const software = within(nav).getByRole('button', { name: 'Software' });
    fireEvent.mouseEnter(software.parentElement!);
    await vi.waitFor(() => expect(software).toHaveAttribute('aria-expanded', 'true'));
    expect(products).toHaveAttribute('aria-expanded', 'false');
    expect(software).toHaveAttribute('aria-expanded', 'true');
    await user.click(
      screen.getByRole('button', { name: 'Close dropdown navigation' }),
    );
    expect(software).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(products, { key: 'ArrowDown' });
    await vi.waitFor(() =>
      expect(
        within(panel).getByRole('link', { name: 'Shop Now' }),
      ).toHaveFocus(),
    );
    await user.keyboard('{Escape}');
    expect(products).toHaveFocus();
  });
  it('groups Explore cards and closes mobile navigation after a link is selected', () => {
    render(<SiteHeader items={initialHomepage.navigation} />);
    const desktop = screen.getByRole('navigation', { name: 'Main navigation' });
    fireEvent.click(within(desktop).getByRole('button', { name: 'Explore' }));
    const panel = document.getElementById('navigation-explore')!;
    expect(
      within(panel)
        .getByRole('region', { name: 'Company' })
        .querySelectorAll('a'),
    ).toHaveLength(4);
    expect(
      within(panel)
        .getByRole('region', { name: 'Inspiration' })
        .querySelectorAll('a'),
    ).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    const mobile = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });
    fireEvent.click(within(mobile).getByRole('button', { name: 'Products' }));
    const link = within(mobile).getByRole('link', { name: 'Bambu Lab P3C' });
    link.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });
    fireEvent.click(link);
    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });
  it('opens actionable support links and closes using either control or Escape', async () => {
    const user = userEvent.setup();
    render(<SupportWidget />);
    await user.click(screen.getByRole('button', { name: 'Open help' }));
    expect(
      screen.getByRole('region', { name: 'Bambu Lab support' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Contact customer support' }),
    ).toHaveAttribute('href', '/support');
    await user.click(screen.getByRole('button', { name: 'Close support' }));
    expect(
      screen.queryByRole('region', { name: 'Bambu Lab support' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open help' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open help' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
