import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/app.reducer';
import { CategoryDTO } from 'src/app/Models/category.dto';
import { CategoryService } from 'src/app/Services/category.service';
import { SharedService } from 'src/app/Services/shared.service';

@Component({
  selector: 'app-categories-list',
  templateUrl: './categories-list.component.html',
  styleUrls: ['./categories-list.component.scss'],
})
export class CategoriesListComponent {
  categories!: CategoryDTO[];

  private userId: string = '';

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private sharedService: SharedService,
    private store: Store<AppState>,
  ) {
    this.store.select('auth').subscribe((auth) => {
      this.userId = auth.credentials.user_id;
      if (this.userId) {
        this.loadCategories();
      }
    });
  }

  private loadCategories(): void {
    let errorResponse: any;
    this.categoryService.getCategoriesByUserId(this.userId).subscribe(
      (categories) => {
        this.categories = categories;
      },
      (error: HttpErrorResponse) => {
        errorResponse = error.error;
        this.sharedService.errorLog(errorResponse);
      },
    );
  }

  createCategory(): void {
    // TODO 7
    this.router.navigateByUrl('/user/category/');
  }

  updateCategory(categoryId: string): void {
    // TODO 8
    this.router.navigateByUrl('/user/category/' + categoryId);
  }

  deleteCategory(categoryId: string): void {
    let errorResponse: any;

    // show confirmation popup
    let result = confirm(
      'Confirm delete category with id: ' + categoryId + ' .',
    );
    if (result) {
      this.categoryService.deleteCategory(categoryId).subscribe(
        (rowsAffected) => {
          if (rowsAffected.affected > 0) {
            // TODO 9
            this.loadCategories();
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
