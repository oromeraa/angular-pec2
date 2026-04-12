import { formatDate } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { finalize } from 'rxjs/operators';
import { AppState } from 'src/app/app.reducer';
import { CategoryService } from 'src/app/Services/category.service';
import { PostService } from 'src/app/Services/post.service';
import { SharedService } from 'src/app/Services/shared.service';
import { CategoryDTO } from '../../../Models/category.dto';
import { PostRequestDTO } from '../../../Models/post-request.dto';
import { PostDTO } from '../../../Models/post.dto';

type PostFormModel = {
  title: FormControl<string>;
  description: FormControl<string>;
  publication_date: FormControl<string>;
  categories: FormControl<string[]>;
};

@Component({
  selector: 'app-post-form',
  templateUrl: './post-form.component.html',
  styleUrls: ['./post-form.component.scss'],
})
export class PostFormComponent implements OnInit {
  post: PostDTO;
  postRequest: PostRequestDTO;
  categoriesList: CategoryDTO[];

  title: FormControl<string>;
  description: FormControl<string>;
  publication_date: FormControl<string>;
  categories: FormControl<string[]>;

  postForm: FormGroup<PostFormModel>;
  isValidForm: boolean | null;

  private isUpdateMode: boolean;
  private postId: string | null;

  private userId: string = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private postService: PostService,
    private formBuilder: FormBuilder,
    private router: Router,
    private sharedService: SharedService,
    private categoryService: CategoryService,
    private store: Store<AppState>,
  ) {
    // TODO 13
    this.isValidForm = null;
    this.postId = this.activatedRoute.snapshot.paramMap.get('id');
    this.post = new PostDTO('', '', 0, 0, new Date());
    this.postRequest = new PostRequestDTO('', '', new Date(), '', [], 0, 0);
    this.categoriesList = [];
    this.isUpdateMode = false;

    this.title = new FormControl(this.post.title, {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(55)],
    });

    this.description = new FormControl(this.post.description, {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)],
    });

    this.publication_date = new FormControl(
      formatDate(new Date(), 'yyyy-MM-dd', 'en'),
      {
        nonNullable: true,
        validators: [Validators.required],
      },
    );

    this.categories = new FormControl<string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    });

    this.postForm = this.formBuilder.group({
      title: this.title,
      description: this.description,
      publication_date: this.publication_date,
      categories: this.categories,
    });
  }

  ngOnInit(): void {
    this.store.select('auth').subscribe((auth) => {
      this.userId = auth.credentials.user_id;
      if (this.userId) {
        this.loadCategories();
      }
    });

    let errorResponse: any;

    if (this.postId) {
      this.isUpdateMode = true;
      this.postService.getPostById(this.postId).subscribe(
        (post) => {
          this.post = post;

          this.title.setValue(this.post.title);
          this.description.setValue(this.post.description);
          this.publication_date.setValue(
            formatDate(this.post.publication_date, 'yyyy-MM-dd', 'en'),
          );
          this.categories.setValue(
            this.post.categories?.map((category) => category.categoryId) ?? [],
          );
        },
        (error: HttpErrorResponse) => {
          errorResponse = error.error;
          this.sharedService.errorLog(errorResponse);
        },
      );
    }
  }

  private loadCategories(): void {
    let errorResponse: any;

    this.categoryService.getCategoriesByUserId(this.userId).subscribe(
      (categories) => {
        this.categoriesList = categories;
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }

  private createPost(): void {
    let errorResponse: any;
    let responseOK = false;

    this.postService
      .createPost(this.postRequest)
      .pipe(
        finalize(async () => {
          await this.sharedService.managementToast(
            'postFeedback',
            responseOK,
            errorResponse,
          );

          if (responseOK) {
            this.router.navigateByUrl('posts');
          }
        }),
      )
      .subscribe(
        () => {
          responseOK = true;
        },
        (error: HttpErrorResponse) => {
          responseOK = false;
          errorResponse = error.error;
          this.sharedService.errorLog(errorResponse);
        },
      );
  }

  private editPost(): void {
    let errorResponse: any;
    let responseOK = false;

    if (!this.postId) {
      return;
    }

    this.postService
      .updatePost(this.postId, this.postRequest)
      .pipe(
        finalize(async () => {
          await this.sharedService.managementToast(
            'postFeedback',
            responseOK,
            errorResponse,
          );

          if (responseOK) {
            this.router.navigateByUrl('posts');
          }
        }),
      )
      .subscribe(
        () => {
          responseOK = true;
        },
        (error: HttpErrorResponse) => {
          responseOK = false;
          errorResponse = error.error;
          this.sharedService.errorLog(errorResponse);
        },
      );
  }

  savePost(): void {
    this.isValidForm = false;

    if (this.postForm.invalid) {
      return;
    }

    this.isValidForm = true;

    if (!this.userId) {
      return;
    }

    const { title, description, publication_date, categories } =
      this.postForm.getRawValue();

    const [y, m, d] = publication_date.split('-').map(Number);
    const publicationDate = new Date(y, m - 1, d);

    this.postRequest = new PostRequestDTO(
      title,
      description,
      publicationDate,
      this.userId,
      categories,
      this.isUpdateMode ? this.post.num_likes : 0,
      this.isUpdateMode ? this.post.num_dislikes : 0,
    );

    if (this.isUpdateMode) {
      this.editPost();
    } else {
      this.createPost();
    }
  }
}
