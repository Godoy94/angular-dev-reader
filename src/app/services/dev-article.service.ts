import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  CuratedTag,
  DevArticle,
  DevArticleApiItem,
  DevArticleDetail,
  DevArticleDetailApi,
  TIMEFRAME_OPTIONS,
  TimeframeKey,
} from '../models/article.model';
import { mapApiArticle, parseMarkdownToBlocks } from '../utils/markdown-parser';

@Injectable({
  providedIn: 'root',
})
export class DevArticleService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'https://dev.to/api/articles';

  getArticles(tag: CuratedTag, timeframe: TimeframeKey, perPage = 24): Observable<DevArticle[]> {
    let params = new HttpParams().set('per_page', String(perPage)).set('tag', tag);

    const tfOption = TIMEFRAME_OPTIONS.find((opt) => opt.key === timeframe);
    if (tfOption?.topDays !== null && tfOption?.topDays !== undefined) {
      params = params.set('top', String(tfOption.topDays));
    }

    return this.http
      .get<DevArticleApiItem[]>(this.apiBase, { params })
      .pipe(map((items) => (Array.isArray(items) ? items.map(mapApiArticle) : [])));
  }

  getArticleById(id: number): Observable<DevArticleDetail> {
    return this.http.get<DevArticleDetailApi>(`${this.apiBase}/${id}`).pipe(
      map((item) => {
        const base = mapApiArticle(item);
        const bodyMarkdown = item.body_markdown ?? '';
        return {
          ...base,
          bodyMarkdown,
          blocks: parseMarkdownToBlocks(bodyMarkdown),
        };
      }),
    );
  }
}
