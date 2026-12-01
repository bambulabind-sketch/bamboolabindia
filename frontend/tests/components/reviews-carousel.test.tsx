import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReviewsCarousel } from '@/features/homepage/components/reviews-carousel';
import { reviewVideos } from '@/features/homepage/config/review-videos';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

let width = 1280;
const media = new Map<
  string,
  { matches: boolean; listeners: Set<() => void> }
>();
const matches = (query: string) =>
  width >= Number(query.match(/min-width:\s*(\d+)px/)?.[1] || Infinity);

function setWidth(value: number) {
  act(() => {
    width = value;
    for (const [query, state] of media) {
      if (state.matches !== matches(query)) {
        state.matches = matches(query);
        for (const listener of state.listeners) listener();
      }
    }
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
  width = 1280;
  media.clear();
  vi.mocked(window.matchMedia).mockImplementation((query) => {
    const state = { matches: matches(query), listeners: new Set<() => void>() };
    media.set(query, state);
    return {
      get matches() {
        return state.matches;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: () => void) =>
        state.listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) =>
        state.listeners.delete(listener),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    } as unknown as MediaQueryList;
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute('open', '');
      this.querySelector('button')?.focus();
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

describe('professional video reviews', () => {
  it('shows all eight supplied videos through arrows and indicators with correct boundary controls', async () => {
    const user = userEvent.setup();
    render(<ReviewsCarousel />);
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(
      screen.getByRole('button', { name: 'Previous review videos' }),
    ).toBeDisabled();
    for (const video of reviewVideos.slice(0, 4)) {
      expect(
        screen.getByRole('button', { name: 'Play ' + video.title }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', {
          name: 'Visit ' + video.channel + ' on YouTube',
        }),
      ).toHaveAttribute('href', video.channelUrl);
    }
    await user.click(
      screen.getByRole('button', { name: 'Next review videos' }),
    );
    for (const video of reviewVideos.slice(4))
      expect(
        screen.getByRole('button', { name: 'Play ' + video.title }),
      ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Next review videos' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Show video page 2' }),
    ).toHaveAttribute('aria-current', 'true');
    await user.click(
      screen.getByRole('button', { name: 'Previous review videos' }),
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 1 to 4 of 8',
    );
    await user.click(screen.getByRole('button', { name: 'Show video page 2' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 5 to 8 of 8',
    );
  });

  it('opens the correct player and fallback link for every supplied ID, then stops playback and restores focus', async () => {
    const user = userEvent.setup();
    render(<ReviewsCarousel />);
    for (const [index, video] of reviewVideos.entries()) {
      await user.click(
        screen.getByRole('button', {
          name: 'Show video page ' + (index < 4 ? 1 : 2),
        }),
      );
      const opener = screen.getByRole('button', {
        name: 'Play ' + video.title,
      });
      await user.click(opener);
      const iframe = screen.getByTitle('YouTube video player: ' + video.title);
      expect(iframe).toHaveAttribute(
        'src',
        'https://www.youtube-nocookie.com/embed/' +
          video.id +
          '?autoplay=1&rel=0&playsinline=1',
      );
      expect(iframe).toHaveAttribute(
        'referrerpolicy',
        'strict-origin-when-cross-origin',
      );
      expect(
        screen.getByRole('link', { name: 'Watch on YouTube' }),
      ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=' + video.id);
      expect(document.body.style.overflow).toBe('hidden');
      await user.click(screen.getByRole('button', { name: 'Close video' }));
      expect(
        screen.queryByTitle('YouTube video player: ' + video.title),
      ).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('');
      expect(opener).toHaveFocus();
    }
  });

  it('opens from captions and closes on native Escape/cancel or a backdrop click', async () => {
    const user = userEvent.setup();
    const video = reviewVideos[0]!;
    render(<ReviewsCarousel />);
    await user.click(screen.getByRole('button', { name: video.title }));
    const dialog = screen.getByRole('dialog', { name: video.title });
    await user.click(screen.getByRole('heading', { name: video.title }));
    expect(dialog).toBeInTheDocument();
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Play ' + video.title }),
    );
    fireEvent.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('uses four/two/one videos per page and resets safely across responsive breakpoints', async () => {
    const user = userEvent.setup();
    render(<ReviewsCarousel />);
    await user.click(
      screen.getByRole('button', { name: 'Next review videos' }),
    );
    setWidth(800);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 1 to 2 of 8',
    );
    expect(
      screen.getByRole('button', { name: 'Show video page 4' }),
    ).toBeInTheDocument();
    setWidth(390);
    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Show video page 8' }));
    expect(
      screen.getByRole('button', { name: 'Play ' + reviewVideos[7]!.title }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Play ' + reviewVideos[7]!.title }),
    );
    setWidth(1280);
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 1 to 4 of 8',
    );
    await user.click(screen.getByRole('button', { name: 'Close video' }));
    expect(
      screen.getByRole('region', { name: 'Professional video reviews' }),
    ).toHaveFocus();
  });

  it('supports arrow keys and horizontal swipes while preserving focus and ignoring vertical gestures', () => {
    render(<ReviewsCarousel />);
    const region = screen.getByRole('region', {
      name: 'Professional video reviews',
    });
    fireEvent.keyDown(
      screen.getByRole('button', { name: 'Play ' + reviewVideos[0]!.title }),
      { key: 'ArrowRight' },
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 5 to 8 of 8',
    );
    expect(region).toHaveFocus();
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    fireEvent.touchStart(region, { touches: [{ clientX: 300, clientY: 200 }] });
    fireEvent.touchEnd(region, {
      changedTouches: [{ clientX: 100, clientY: 205 }],
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 5 to 8 of 8',
    );
    fireEvent.touchStart(region, { touches: [{ clientX: 200, clientY: 300 }] });
    fireEvent.touchEnd(region, {
      changedTouches: [{ clientX: 210, clientY: 100 }],
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing videos 5 to 8 of 8',
    );
  });

  it('suppresses the synthetic click after swiping without blocking a later deliberate click', () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
    render(<ReviewsCarousel />);
    const region = screen.getByRole('region', {
      name: 'Professional video reviews',
    });
    fireEvent.touchStart(region, { touches: [{ clientX: 300, clientY: 200 }] });
    fireEvent.touchEnd(region, {
      changedTouches: [{ clientX: 100, clientY: 205 }],
    });
    const video = reviewVideos[4]!;
    fireEvent.click(
      screen.getByRole('button', { name: 'Play ' + video.title }),
      { detail: 1 },
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    now.mockReturnValue(2000);
    fireEvent.click(
      screen.getByRole('button', { name: 'Play ' + video.title }),
      { detail: 1 },
    );
    expect(
      screen.getByRole('dialog', { name: video.title }),
    ).toBeInTheDocument();
    now.mockRestore();
  });
});
