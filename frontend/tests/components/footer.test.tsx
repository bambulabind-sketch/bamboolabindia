import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewsletterSignup } from '@/features/newsletter/components/newsletter-signup';
import { CookieSettings } from '@/components/layout/cookie-settings';
import { ReviewsCarousel } from '@/features/homepage/components/reviews-carousel';
import { reviewVideos } from '@/features/homepage/config/review-videos';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));
const success = () =>
  new Response(
    JSON.stringify({
      data: { message: 'Thanks! Your subscription request has been saved.' },
    }),
    { status: 202, headers: { 'Content-Type': 'application/json' } },
  );

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.dispatchEvent(
    new StorageEvent('storage', { key: 'commerce-cookie-preferences-v1' }),
  );
  vi.stubGlobal('fetch', vi.fn());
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

describe('newsletter signup', () => {
  it('requires explicit consent before making a request', async () => {
    const user = userEvent.setup();
    render(<NewsletterSignup />);
    await user.type(
      screen.getByRole('textbox', { name: 'Email address' }),
      'person@example.com',
    );
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('submits email/consent once, prevents repeat clicks while pending, and displays the API acknowledgement', async () => {
    const user = userEvent.setup();
    let finish!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    render(<NewsletterSignup />);
    await user.type(
      screen.getByRole('textbox', { name: 'Email address' }),
      'person@example.com',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('button', { name: 'Signing up…' })).toBeDisabled();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = vi.mocked(fetch).mock.calls[0]!;
    expect(url).toBe('/api/v1/newsletter/subscriptions');
    expect(JSON.parse(options!.body as string)).toEqual({
      email: 'person@example.com',
      consent: true,
    });
    expect(options!.headers).toMatchObject({
      'X-Requested-With': 'commerce-storefront',
    });
    await act(async () => {
      finish(success());
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Your subscription request has been saved',
    );
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue(
      '',
    );
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('surfaces backend errors and allows a successful retry without losing the entered data', async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { message: 'Too many requests. Please try again later.' },
          }),
          { status: 429 },
        ),
      )
      .mockResolvedValueOnce(success());
    render(<NewsletterSignup />);
    await user.type(
      screen.getByRole('textbox', { name: 'Email address' }),
      'retry@example.com',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Too many requests');
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue(
      'retry@example.com',
    );
    expect(screen.getByRole('checkbox')).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'request has been saved',
      ),
    );
  });
});

describe('cookie preferences', () => {
  it('saves the preference and actually prevents/re-enables YouTube iframe loading', async () => {
    const user = userEvent.setup();
    const video = reviewVideos[0]!;
    render(
      <>
        <CookieSettings />
        <ReviewsCarousel videos={[video]} />
      </>,
    );
    const settings = screen.getByRole('button', { name: 'Cookie Settings' });
    await user.click(settings);
    await user.click(
      screen.getByRole('checkbox', { name: 'Allow YouTube video embeds' }),
    );
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));
    expect(settings).toHaveFocus();
    expect(
      JSON.parse(localStorage.getItem('commerce-cookie-preferences-v1')!)
        .externalMedia,
    ).toBe(false);
    await user.click(
      screen.getByRole('button', { name: 'Play ' + video.title }),
    );
    expect(
      screen.queryByTitle('YouTube video player: ' + video.title),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Watch on YouTube' }),
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=' + video.id);
    await user.click(
      screen.getByRole('button', { name: 'Allow YouTube videos' }),
    );
    expect(
      screen.getByTitle('YouTube video player: ' + video.title),
    ).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem('commerce-cookie-preferences-v1')!)
        .externalMedia,
    ).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Close video' }));
    expect(document.body.style.overflow).toBe('');
  });

  it('dismisses with Escape/backdrop without saving a changed choice', async () => {
    const user = userEvent.setup();
    render(<CookieSettings />);
    await user.click(screen.getByRole('button', { name: 'Cookie Settings' }));
    await user.click(
      screen.getByRole('checkbox', { name: 'Allow YouTube video embeds' }),
    );
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem('commerce-cookie-preferences-v1')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Cookie Settings' }));
    expect(screen.getByRole('checkbox')).toBeChecked();
    fireEvent.click(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps preferences effective for the current visit if browser storage is blocked', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    render(<CookieSettings />);
    await user.click(screen.getByRole('button', { name: 'Cookie Settings' }));
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Save preferences' }));
    await user.click(screen.getByRole('button', { name: 'Cookie Settings' }));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
});
