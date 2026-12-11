import type { Locator } from '@playwright/test';
import { pages } from '../config/data/pages';
import { settings } from '../config/settings';
import { BasePage } from './BasePage';

export class GamesPage extends BasePage {
  protected readonly path = pages.games;

  // CSS attribute selector: the game links share the same or no distinctive text ("SPUSTIT HRU"),
  // only their target address tells them apart.
  gameLink(path: string): Locator {
    return this.page.getByRole('main').locator(`a[href="${new URL(path, settings.baseURL).href}"]`).first();
  }
}
