import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface Document {
    id?: number;
    title: string;
    documentType: string;
    content: string;
    language: string;
    createdAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class DocumentService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + '/document';

    generate(promptData: any): Observable<{ content: string }> {
        return this.http.post<{ content: string }>(`${this.apiUrl}/generate`, promptData);
    }

    save(doc: Document): Observable<Document> {
        return this.http.post<Document>(`${this.apiUrl}/save`, doc);
    }

    getMyDocuments(): Observable<Document[]> {
        return this.http.get<Document[]>(this.apiUrl);
    }

    getDocument(id: number): Observable<Document> {
        return this.http.get<Document>(`${this.apiUrl}/${id}`);
    }

    update(id: number, content: string): Observable<Document> {
        return this.http.put<Document>(`${this.apiUrl}/${id}`, JSON.stringify(content), {
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    download(id: number): Observable<Blob> {
        return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
    }
}
