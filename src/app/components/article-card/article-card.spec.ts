import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DevArticle } from '../../models/article.model';
import { ArticleCardComponent } from './article-card';

describe('ArticleCardComponent', () => {
  let fixture: ComponentFixture<ArticleCardComponent>;
  let component: ArticleCardComponent;

  const sample: DevArticle = {
    id: 303,
    title: 'Testando Componentes Standalone',
    description: 'Exemplo prático com Vitest e Angular 22',
    url: 'https://dev.to/test/standalone',
    publishedAt: '2026-12-22T15:00:00Z',
    readingTimeMinutes: 4,
    reactionsCount: 55,
    commentsCount: 7,
    tags: ['angular', 'vitest', 'testing'],
    coverImage: null,
    authorName: 'Rafael Lima',
    authorUsername: 'rafael',
    authorAvatar: null,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ArticleCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('article', sample);
    fixture.detectChanges();
  });

  it('renderiza título, autor, tags e métricas do artigo', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Testando Componentes Standalone');
    expect(el.textContent).toContain('Rafael Lima');
    expect(el.textContent).toContain('#angular');
    expect(el.textContent).toContain('4 min');
  });

  it('emite openArticle ao clicar no botão Ler', () => {
    let emittedId = 0;
    component.openArticle.subscribe((a) => (emittedId = a.id));
    const readBtn = fixture.nativeElement.querySelector('.btn-primary') as HTMLButtonElement;
    readBtn.click();
    expect(emittedId).toBe(303);
  });

  it('emite toggleSave e exibe rótulo Salvo quando saved=true', () => {
    let savedClicked = false;
    component.toggleSave.subscribe(() => (savedClicked = true));
    fixture.componentRef.setInput('saved', true);
    fixture.detectChanges();

    const saveBtn = fixture.nativeElement.querySelector('.btn-secondary') as HTMLButtonElement;
    expect(saveBtn.textContent?.trim()).toBe('Salvo');
    saveBtn.click();
    expect(savedClicked).toBe(true);
  });

  it('exibe badge Lido e emite toggleRead quando read=true', () => {
    let readId = 0;
    component.toggleRead.subscribe((id) => (readId = id));
    fixture.componentRef.setInput('read', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.badge-read')?.textContent?.trim()).toBe('Lido');
    (el.querySelector('.btn-ghost') as HTMLButtonElement).click();
    expect(readId).toBe(303);
  });
});
