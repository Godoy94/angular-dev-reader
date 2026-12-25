import { Component, HostListener, input, output } from '@angular/core';
import { DevArticle, DevArticleDetail } from '../../models/article.model';
import { formatPublishedDate } from '../../utils/markdown-parser';

@Component({
  selector: 'app-article-modal',
  imports: [],
  templateUrl: './article-modal.html',
  styleUrl: './article-modal.scss',
})
export class ArticleModalComponent {
  readonly summary = input.required<DevArticle>();
  readonly detail = input<DevArticleDetail | null>(null);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  readonly saved = input<boolean>(false);
  readonly read = input<boolean>(false);

  readonly closeModal = output<void>();
  readonly retryLoad = output<void>();
  readonly toggleSave = output<DevArticle>();
  readonly toggleRead = output<number>();

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.closeModal.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal.emit();
    }
  }

  formatDate(iso: string): string {
    return formatPublishedDate(iso);
  }
}
