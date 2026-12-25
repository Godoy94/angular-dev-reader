import { Component, input, output } from '@angular/core';
import { DevArticle } from '../../models/article.model';
import { formatPublishedDate } from '../../utils/markdown-parser';

@Component({
  selector: 'app-article-card',
  imports: [],
  templateUrl: './article-card.html',
  styleUrl: './article-card.scss',
})
export class ArticleCardComponent {
  readonly article = input.required<DevArticle>();
  readonly saved = input<boolean>(false);
  readonly read = input<boolean>(false);

  readonly openArticle = output<DevArticle>();
  readonly toggleSave = output<DevArticle>();
  readonly toggleRead = output<number>();

  formatDate(iso: string): string {
    return formatPublishedDate(iso);
  }
}
