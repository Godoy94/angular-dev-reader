import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { DevArticleApiItem, DevArticleDetailApi } from './models/article.model';

describe('App (Leitor Dev)', () => {
  let fixture: ComponentFixture<App>;
  let component: App;
  let httpMock: HttpTestingController;

  const mockArticles: DevArticleApiItem[] = [
    {
      id: 10,
      title: 'Angular 22 Signals na Prática',
      description: 'Guia completo de reatividade com Signals',
      url: 'https://dev.to/u/angular-signals',
      published_at: '2026-12-20T12:00:00Z',
      reading_time_minutes: 7,
      public_reactions_count: 120,
      comments_count: 14,
      tag_list: ['angular', 'typescript'],
      cover_image: null,
      user: { name: 'Lucas Mendes', username: 'lucasm', profile_image_90: null },
    },
    {
      id: 20,
      title: 'Arquitetura Limpa em TypeScript',
      description: 'Separando domínio e infraestrutura no front-end',
      url: 'https://dev.to/u/clean-arch-ts',
      published_at: '2026-12-18T12:00:00Z',
      reading_time_minutes: 9,
      public_reactions_count: 95,
      comments_count: 8,
      tag_list: ['typescript', 'architecture'],
      cover_image: null,
      user: { name: 'Beatriz Costa', username: 'beacosta', profile_image_90: null },
    },
  ];

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  function flushInitialLoad(items: DevArticleApiItem[] = mockArticles): void {
    fixture.detectChanges();
    const req = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    req.flush(items);
    fixture.detectChanges();
  }

  it('exibe skeleton de carregamento antes da resposta da API', () => {
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.skeleton-card').length).toBe(6);

    const req = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    req.flush(mockArticles);
    fixture.detectChanges();
    expect(el.querySelectorAll('.skeleton-card').length).toBe(0);
  });

  it('renderiza os artigos retornados pela API DEV.to', () => {
    flushInitialLoad();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Leitor Dev');
    expect(el.textContent).toContain('Angular 22 Signals na Prática');
    expect(el.textContent).toContain('Arquitetura Limpa em TypeScript');
  });

  it('exibe estado de erro e permite tentar novamente', () => {
    fixture.detectChanges();
    const req1 = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    req1.flush('Erro', { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.state-error')).toBeTruthy();

    const retryBtn = el.querySelector('.state-error .btn-action') as HTMLButtonElement;
    retryBtn.click();
    fixture.detectChanges();

    const req2 = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=angular&top=30',
    );
    req2.flush(mockArticles);
    fixture.detectChanges();
    expect(el.textContent).toContain('Angular 22 Signals na Prática');
  });

  it('troca de tag curada e refaz consulta na API', () => {
    flushInitialLoad();
    component.selectTag('devops');
    fixture.detectChanges();

    const req = httpMock.expectOne(
      'https://dev.to/api/articles?per_page=24&tag=devops&top=30',
    );
    req.flush([mockArticles[1]]);
    fixture.detectChanges();

    expect(component.selectedTag()).toBe('devops');
    expect(component.visibleArticles().length).toBe(1);
  });

  it('troca período de publicação para Recentes sem enviar top', () => {
    flushInitialLoad();
    component.selectTimeframe('latest');
    fixture.detectChanges();

    const req = httpMock.expectOne('https://dev.to/api/articles?per_page=24&tag=angular');
    req.flush(mockArticles);
    fixture.detectChanges();
    expect(component.selectedTimeframe()).toBe('latest');
  });

  it('filtra artigos localmente por termo de busca e exibe estado vazio', () => {
    flushInitialLoad();
    component.searchQuery.set('Beatriz');
    fixture.detectChanges();
    expect(component.visibleArticles().length).toBe(1);
    expect(component.visibleArticles()[0].id).toBe(20);

    component.searchQuery.set('termo-inexistente-xyz');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Nenhum artigo encontrado');

    component.clearSearch();
    fixture.detectChanges();
    expect(component.visibleArticles().length).toBe(2);
  });

  it('salva artigo na Lista de Leitura e exibe na aba correspondente', () => {
    flushInitialLoad();
    const firstArticle = component.articles()[0];
    component.onToggleSave(firstArticle);
    component.selectTab('reading-list');
    fixture.detectChanges();

    expect(component.storage.savedCount()).toBe(1);
    expect(component.visibleArticles().map((a) => a.id)).toEqual([10]);
  });

  it('exibe estado vazio na aba Lista de Leitura quando não há salvos', () => {
    flushInitialLoad();
    component.selectTab('reading-list');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Sua lista de leitura está vazia');
  });

  it('abre modal do leitor, marca artigo como lido e renderiza blocos seguros', () => {
    flushInitialLoad();
    const firstArticle = component.articles()[0];
    component.openReader(firstArticle);
    fixture.detectChanges();

    const detailResponse: DevArticleDetailApi = {
      ...mockArticles[0],
      body_markdown: '## Conceito\nParágrafo seguro sem HTML bruto.\n```ts\nconst ok = true;\n```',
    };
    const req = httpMock.expectOne('https://dev.to/api/articles/10');
    req.flush(detailResponse);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="dialog"]')).toBeTruthy();
    expect(el.textContent).toContain('Parágrafo seguro sem HTML bruto.');
    expect(el.textContent).toContain('const ok = true;');
    expect(component.storage.isRead(10)).toBe(true);

    component.closeReader();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('trata erro no carregamento do modal e permite retry', () => {
    flushInitialLoad();
    component.openReader(component.articles()[0]);
    fixture.detectChanges();

    const req1 = httpMock.expectOne('https://dev.to/api/articles/10');
    req1.flush('Erro', { status: 500, statusText: 'Error' });
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.modal-error')).toBeTruthy();

    component.retryDetail();
    fixture.detectChanges();
    const req2 = httpMock.expectOne('https://dev.to/api/articles/10');
    req2.flush({ ...mockArticles[0], body_markdown: 'Conteúdo recuperado' });
    fixture.detectChanges();
    expect(el.textContent).toContain('Conteúdo recuperado');
  });

  it('exibe artigos lidos na aba Lidos', () => {
    flushInitialLoad();
    component.onToggleRead(20);
    component.selectTab('read');
    fixture.detectChanges();

    expect(component.visibleArticles().map((a) => a.id)).toEqual([20]);
  });
});
