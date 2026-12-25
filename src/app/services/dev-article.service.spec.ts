import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DevArticleApiItem, DevArticleDetailApi } from '../models/article.model';
import { DevArticleService } from './dev-article.service';

describe('DevArticleService', () => {
  let service: DevArticleService;
  let httpMock: HttpTestingController;

  const mockItem: DevArticleApiItem = {
    id: 5001,
    title: 'Signals no Angular 22',
    description: 'Padrões reativos modernos',
    url: 'https://dev.to/dev/signals-angular-22',
    published_at: '2026-12-20T10:00:00Z',
    reading_time_minutes: 6,
    public_reactions_count: 85,
    comments_count: 12,
    tag_list: ['angular', 'signals'],
    cover_image: 'https://example.com/cover.png',
    user: { name: 'Carlos', username: 'carlosdev', profile_image_90: null },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DevArticleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('busca artigos com tag e parâmetro top para período mensal', () => {
    let resultLength = 0;
    service.getArticles('angular', 'month').subscribe((articles) => {
      resultLength = articles.length;
      expect(articles[0].id).toBe(5001);
      expect(articles[0].tags).toEqual(['angular', 'signals']);
    });

    const req = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    expect(req.request.method).toBe('GET');
    req.flush([mockItem]);
    expect(resultLength).toBe(1);
  });

  it('busca artigos sem parâmetro top quando o período é Recentes', () => {
    service.getArticles('typescript', 'latest').subscribe((articles) => {
      expect(articles).toEqual([]);
    });

    const req = httpMock.expectOne('https://dev.to/api/articles?per_page=24&tag=typescript');
    expect(req.request.params.has('top')).toBe(false);
    req.flush([]);
  });

  it('usa top=7 para período Semana e top=365 para período Ano', () => {
    service.getArticles('devops', 'week').subscribe();
    const reqWeek = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=devops&top=7',
    );
    reqWeek.flush([]);

    service.getArticles('architecture', 'year').subscribe();
    const reqYear = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=architecture&top=365',
    );
    reqYear.flush([]);
  });

  it('busca detalhes de um artigo por ID e converte markdown em blocos', () => {
    const detailResponse: DevArticleDetailApi = {
      ...mockItem,
      tag_list: 'angular, typescript',
      body_markdown: '## Resumo\nTexto principal do artigo.',
    };

    service.getArticleById(5001).subscribe((detail) => {
      expect(detail.id).toBe(5001);
      expect(detail.tags).toEqual(['angular', 'typescript']);
      expect(detail.blocks).toEqual([
        { type: 'heading', level: 2, text: 'Resumo' },
        { type: 'paragraph', text: 'Texto principal do artigo.' },
      ]);
    });

    const req = httpMock.expectOne('https://dev.to/api/articles/5001');
    expect(req.request.method).toBe('GET');
    req.flush(detailResponse);
  });

  it('propaga erro HTTP quando a API falha', () => {
    let status = 0;
    service.getArticles('angular', 'month').subscribe({
      error: (err) => {
        status = err.status;
      },
    });

    const req = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    req.flush('Erro interno', { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
  });
});
