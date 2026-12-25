import { Injectable, computed, signal } from '@angular/core';
import { DevArticle } from '../models/article.model';

export const READING_LIST_STORAGE_KEY = 'dev_reader_reading_list_v1';
export const READ_IDS_STORAGE_KEY = 'dev_reader_read_ids_v1';

@Injectable({
  providedIn: 'root',
})
export class ReadingStorageService {
  private readonly savedArticlesSignal = signal<DevArticle[]>(this.loadSavedArticles());
  private readonly readIdsSignal = signal<number[]>(this.loadReadIds());

  readonly savedArticles = this.savedArticlesSignal.asReadonly();
  readonly readIds = this.readIdsSignal.asReadonly();
  readonly savedCount = computed(() => this.savedArticlesSignal().length);
  readonly readCount = computed(() => this.readIdsSignal().length);

  isSaved(articleId: number): boolean {
    return this.savedArticlesSignal().some((item) => item.id === articleId);
  }

  isRead(articleId: number): boolean {
    return this.readIdsSignal().includes(articleId);
  }

  toggleSaved(article: DevArticle): boolean {
    const current = this.savedArticlesSignal();
    const exists = current.some((item) => item.id === article.id);
    const updated = exists
      ? current.filter((item) => item.id !== article.id)
      : [article, ...current];
    this.savedArticlesSignal.set(updated);
    this.persist(READING_LIST_STORAGE_KEY, updated);
    return !exists;
  }

  toggleRead(articleId: number): boolean {
    const current = this.readIdsSignal();
    const exists = current.includes(articleId);
    const updated = exists
      ? current.filter((id) => id !== articleId)
      : [articleId, ...current];
    this.readIdsSignal.set(updated);
    this.persist(READ_IDS_STORAGE_KEY, updated);
    return !exists;
  }

  markAsRead(articleId: number): void {
    if (this.isRead(articleId)) {
      return;
    }
    const updated = [articleId, ...this.readIdsSignal()];
    this.readIdsSignal.set(updated);
    this.persist(READ_IDS_STORAGE_KEY, updated);
  }

  clearSaved(): void {
    this.savedArticlesSignal.set([]);
    this.persist(READING_LIST_STORAGE_KEY, []);
  }

  clearRead(): void {
    this.readIdsSignal.set([]);
    this.persist(READ_IDS_STORAGE_KEY, []);
  }

  private loadSavedArticles(): DevArticle[] {
    try {
      const raw = localStorage.getItem(READING_LIST_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? (parsed.filter((item) => item && typeof item === 'object' && 'id' in item) as DevArticle[])
        : [];
    } catch {
      return [];
    }
  }

  private loadReadIds(): number[] {
    try {
      const raw = localStorage.getItem(READ_IDS_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is number => typeof id === 'number')
        : [];
    } catch {
      return [];
    }
  }

  private persist(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }
}
