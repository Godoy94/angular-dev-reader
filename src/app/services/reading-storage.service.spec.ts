import { TestBed } from '@angular/core/testing';
import { DevArticle } from '../models/article.model';
import {
  READ_IDS_STORAGE_KEY,
  READING_LIST_STORAGE_KEY,
  ReadingStorageService,
} from './reading-storage.service';

describe('ReadingStorageService', () => {
  const sampleArticle: DevArticle = {
    id: 77,
    title: 'Arquitetura Modular',
    description: 'Boas práticas de front-end',
    url: 'https://dev.to/test/modular',
    publishedAt: '2026-12-10T09:00:00Z',
    readingTimeMinutes: 5,
    reactionsCount: 30,
    commentsCount: 4,
    tags: ['architecture'],
    coverImage: null,
    authorName: 'Marina',
    authorUsername: 'marina',
    authorAvatar: null,
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('inicia vazio quando não há dados no localStorage', () => {
    const service = TestBed.inject(ReadingStorageService);
    expect(service.savedCount()).toBe(0);
    expect(service.readCount()).toBe(0);
  });

  it('salva e remove artigos da lista de leitura persistindo no localStorage', () => {
    const service = TestBed.inject(ReadingStorageService);
    expect(service.toggleSaved(sampleArticle)).toBe(true);
    expect(service.isSaved(77)).toBe(true);
    expect(service.savedCount()).toBe(1);
    expect(JSON.parse(localStorage.getItem(READING_LIST_STORAGE_KEY) || '[]')).toHaveLength(1);

    expect(service.toggleSaved(sampleArticle)).toBe(false);
    expect(service.isSaved(77)).toBe(false);
    expect(service.savedCount()).toBe(0);
  });

  it('alterna estado de leitura e marca como lido sem duplicar', () => {
    const service = TestBed.inject(ReadingStorageService);
    service.markAsRead(77);
    service.markAsRead(77);
    expect(service.readCount()).toBe(1);
    expect(service.isRead(77)).toBe(true);
    expect(JSON.parse(localStorage.getItem(READ_IDS_STORAGE_KEY) || '[]')).toEqual([77]);

    expect(service.toggleRead(77)).toBe(false);
    expect(service.isRead(77)).toBe(false);
  });

  it('carrega dados previamente salvos no localStorage', () => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify([sampleArticle]));
    localStorage.setItem(READ_IDS_STORAGE_KEY, JSON.stringify([77]));

    const service = TestBed.inject(ReadingStorageService);
    expect(service.savedCount()).toBe(1);
    expect(service.readCount()).toBe(1);
    expect(service.isSaved(77)).toBe(true);
    expect(service.isRead(77)).toBe(true);
  });

  it('ignora JSON corrompido no localStorage sem lançar exceção', () => {
    localStorage.setItem(READING_LIST_STORAGE_KEY, '{invalido');
    localStorage.setItem(READ_IDS_STORAGE_KEY, 'not-json');

    const service = TestBed.inject(ReadingStorageService);
    expect(service.savedArticles()).toEqual([]);
    expect(service.readIds()).toEqual([]);
  });

  it('limpa lista de salvos e lista de lidos', () => {
    const service = TestBed.inject(ReadingStorageService);
    service.toggleSaved(sampleArticle);
    service.markAsRead(77);
    service.clearSaved();
    service.clearRead();
    expect(service.savedCount()).toBe(0);
    expect(service.readCount()).toBe(0);
  });
});
