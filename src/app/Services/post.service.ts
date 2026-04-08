import { HttpClient } from '@angular/common/http';
import { NONE_TYPE } from '@angular/compiler';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PostRequestDTO } from '../Models/post-request.dto';
import { PostDTO } from '../Models/post.dto';
import { SharedService } from './shared.service';

export interface updateResponse {
  affected: number;
}

export interface deleteResponse {
  affected: number;
}

@Injectable({
  providedIn: 'root',
})
export class PostService {
  private urlBlogUocApi: string;
  private controller: string;

  constructor(
    private http: HttpClient,
    private sharedService: SharedService,
  ) {
    this.controller = 'posts';
    this.urlBlogUocApi = 'http://localhost:3000/' + this.controller;
  }

  getPosts(): Observable<PostDTO[]> {
    return this.http
      .get<PostDTO[]>(this.urlBlogUocApi)
      .pipe(catchError(this.sharedService.handleError));
  }

  getPostsByUserId(userId: string): Observable<PostDTO[]> {
    // TODO 22
    return this.http
      .get<PostDTO[]>('http://localhost:3000/users/posts/' + userId)
      .pipe(catchError(this.sharedService.handleError));
  }

  getPostById(postId: string): Observable<PostDTO> {
    return this.http
      .get<PostDTO>(this.urlBlogUocApi + '/' + postId)
      .pipe(catchError(this.sharedService.handleError));
  }

  createPost(post: PostRequestDTO): Observable<PostDTO> {
    return this.http
      .post<PostDTO>(this.urlBlogUocApi, post)
      .pipe(catchError(this.sharedService.handleError));
  }

  updatePost(postId: string, post: PostRequestDTO): Observable<PostDTO> {
    return this.http
      .put<PostDTO>(this.urlBlogUocApi + '/' + postId, post)
      .pipe(catchError(this.sharedService.handleError));
  }

  likePost(postId: string): Observable<updateResponse> {
    return this.http
      .put<updateResponse>(this.urlBlogUocApi + '/like/' + postId, NONE_TYPE)
      .pipe(catchError(this.sharedService.handleError));
  }

  dislikePost(postId: string): Observable<updateResponse> {
    return this.http
      .put<updateResponse>(this.urlBlogUocApi + '/dislike/' + postId, NONE_TYPE)
      .pipe(catchError(this.sharedService.handleError));
  }

  deletePost(postId: string): Observable<deleteResponse> {
    return this.http
      .delete<deleteResponse>(this.urlBlogUocApi + '/' + postId)
      .pipe(catchError(this.sharedService.handleError));
  }
}
