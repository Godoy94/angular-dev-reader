import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ArticleCardComponent } from './components/article-card/article-card';
import { ArticleModalComponent } from './components/article-modal/article-modal';
import {
  CURATED_TAGS,
  CuratedTag,
  DevArticle,
  DevArticleDetail,
  TIMEFRAME_OPTIONS,
  TimeframeKey,
  ViewTab,
} from './models/article.model';
import { DevArticleService } from './services/dev-article.service';
import { ReadingStorageService } from './services/reading-storage.service';

@Component({
  selector: 'app-root',
  imports: [ArticleCardComponent, ArticleModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly articleService = inject(DevArticleService);
  readonly storage = inject(ReadingStorageService);

  readonly curatedTags = CURATED_TAGS;
  readonly timeframeOptions = TIMEFRAME_OPTIONS;

  readonly selectedTag = signal<CuratedTag>('angular');
  readonly selectedTimeframe = signal<TimeframeKey>('month');
  readonly activeTab = signal<ViewTab>('explore');
  readonly searchQuery = signal<string>('');

  readonly articles = signal<DevArticle[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly selectedArticle = signal<DevArticle | null>(null);
  readonly articleDetail = signal<DevArticleDetail | null>(null);
  readonly detailLoading = signal<boolean>(false);
  readonly detailError = signal<string | null>(null);

  readonly visibleArticles = computed<DevArticle[]>(() => {
    const tab = this.activeTab();
    const query = this.searchQuery().trim().toLowerCase();

    let source: DevArticle[];
    if (tab === 'reading-list') {
      source = this.storage.savedArticles();
    } else if (tab === 'read') {
      const readSet = new Set(this.storage.readIds());
      const combined = new Map<number, DevArticle>();
      for (const item of [...this.storage.savedArticles(), ...this.articles()]) {
        if (readSet.has(item.id) && !combined.has(item.id)) {
          combined.set(item.id, item);
        }
      }
      source = Array.from(combined.values());
    } else {
      source = this.articles();
    }

    if (!query) {
      return source;
    }

    return source.filter((article) => {
      const haystack = [
        article.title,
        article.description,
        article.authorName,
        article.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  });

  readonly skeletonItems = [1, 2, 3, 4, 5, 6];

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(): void {
    this.loading.set(true);
    this.error.set(null);

    this.articleService.getArticles(this.selectedTag(), this.selectedTimeframe()).subscribe({
      next: (items) => {
        this.articles.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(
          'Não foi possível carregar os artigos do DEV.to agora. Verifique sua conexão e tente novamente.',
        );
        this.loading.set(false);
      },
    });
  }

  selectTag(tag: CuratedTag): void {
    if (this.selectedTag() === tag && this.activeTab() === 'explore') {
      return;
    }
    this.selectedTag.set(tag);
    this.activeTab.set('explore');
    this.loadArticles();
  }

  selectTimeframe(timeframe: TimeframeKey): void {
    if (this.selectedTimeframe() === timeframe) {
      return;
    }
    this.selectedTimeframe.set(timeframe);
    this.activeTab.set('explore');
    this.loadArticles();
  }

  selectTab(tab: ViewTab): void {
    this.activeTab.set(tab);
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  clearSearch(): void {
    this.searchQuery.set('');
  }

  openReader(article: DevArticle): void {
    this.selectedArticle.set(article);
    this.articleDetail.set(null);
    this.detailError.set(null);
    this.storage.markAsRead(article.id);
    this.fetchArticleDetail(article.id);
  }

  retryDetail(): void {
    const current = this.selectedArticle();
    if (current) {
      this.fetchArticleDetail(current.id);
    }
  }

  closeReader(): void {
    this.selectedArticle.set(null);
    this.articleDetail.set(null);
    this.detailError.set(null);
    this.detailLoading.set(false);
  }

  onToggleSave(article: DevArticle): void {
    this.storage.toggleSaved(article);
  }

  onToggleRead(articleId: number): void {
    this.storage.toggleRead(articleId);
  }

  private fetchArticleDetail(id: number): void {
    this.detailLoading.set(true);
    this.detailError.set(null);

    this.articleService.getArticleById(id).subscribe({
      next: (detail) => {
        this.articleDetail.set(detail);
        this.detailLoading.set(false);
      },
      error: () => {
        this.detailError.set('Não foi possível carregar o texto completo deste artigo.');
        this.detailLoading.set(false);
      },
    });
  }
}
