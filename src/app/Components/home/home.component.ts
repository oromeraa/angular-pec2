import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/app.reducer';
import { PostDTO } from 'src/app/Models/post.dto';
import { PostService } from 'src/app/Services/post.service';
import { SharedService } from 'src/app/Services/shared.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  posts!: PostDTO[];
  showButtons: boolean;
  constructor(
    private postService: PostService,
    private sharedService: SharedService,
    private router: Router,
    private store: Store<AppState>,
  ) {
    this.showButtons = false;
    this.loadPosts();
  }

  ngOnInit(): void {
    // Lo dejo aquí para no consultar el store cada vez que se pulse un botón de like/dislike
    this.store.select('auth').subscribe((auth) => {
      if (auth.credentials.user_id) {
        this.showButtons = true;
      } else {
        this.showButtons = false;
      }
    });
  }

  private loadPosts(): void {
    // TODO 2
    let errorResponse: any;
    this.postService.getPosts().subscribe(
      (posts) => {
        this.posts = posts;
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }

  like(postId: string): void {
    let errorResponse: any;
    this.postService.likePost(postId).subscribe(
      () => {
        this.loadPosts();
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }

  dislike(postId: string): void {
    let errorResponse: any;
    this.postService.dislikePost(postId).subscribe(
      () => {
        this.loadPosts();
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }
}
