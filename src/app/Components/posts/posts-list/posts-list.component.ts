import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { PostService } from 'src/app/Services/post.service';
import { SharedService } from 'src/app/Services/shared.service';
import { AppState } from '../../../app.reducer';
import { PostDTO } from '../../../Models/post.dto';

@Component({
  selector: 'app-posts-list',
  templateUrl: './posts-list.component.html',
  styleUrls: ['./posts-list.component.scss'],
})
export class PostsListComponent {
  posts!: PostDTO[];
  private userId: string = '';

  constructor(
    private postService: PostService,
    private router: Router,
    private sharedService: SharedService,
    private store: Store<AppState>,
  ) {
    this.store.select('auth').subscribe((auth) => {
      this.userId = auth.credentials.user_id;
      if (this.userId) {
        this.loadPosts();
      }
    });
  }
  // TODO 12

  private loadPosts(): void {
    let errorResponse: any;
    this.postService.getPostsByUserId(this.userId).subscribe(
      (posts) => {
        this.posts = posts;
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }

  createPost(): void {
    this.router.navigateByUrl('/user/post');
  }

  updatePost(postId: string): void {
    this.router.navigateByUrl('/user/post/' + postId);
  }

  deletePost(postId: string): void {
    let errorResponse: any;

    const result = confirm('Confirm delete post with id: ' + postId + ' .');

    if (result) {
      this.postService.deletePost(postId).subscribe(
        (rowsAffected) => {
          if (rowsAffected.affected > 0) {
            this.loadPosts();
          }
        },
        (error: HttpErrorResponse) => {
          errorResponse = error.error;
          this.sharedService.errorLog(errorResponse);
        },
      );
    }
  }
}
