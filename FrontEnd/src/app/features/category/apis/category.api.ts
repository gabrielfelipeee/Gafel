import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { CreateOrEditCategoryRequest } from '../interfaces/create-or-edit-category-request.interface';
import { Category } from '../../../shared/interfaces/category.interface';
import { PagedResponse } from '@shared/interfaces/paged-response.interface';
import { CategoryType } from '../../../shared/enums/category-type.enum';

@Injectable({
  providedIn: 'root',
})
export class CategoryApi {
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  private readonly http = inject(HttpClient);

  create(category: CreateOrEditCategoryRequest): Observable<void> {
    return this.http.post<void>(this.baseUrl, category);
  }

  update(id: string, category: CreateOrEditCategoryRequest) {
    return this.http.put<void>(`${this.baseUrl}/${id}`, category);
  }

  getAll(
    offset = 0,
    limit = 10,
    type: CategoryType | null = null,
    categoryName: string | null = null,
  ): Observable<PagedResponse<Category>> {
    let params = new HttpParams().set('offset', offset).set('limit', limit);

    if (type !== null && type !== undefined) params = params.set('type', type);
    if (categoryName) params = params.set('categoryName', categoryName);

    return this.http.get<PagedResponse<Category>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.baseUrl}/${id}`);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
