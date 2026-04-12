import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { finalize } from 'rxjs/operators';
import { SharedService } from 'src/app/Services/shared.service';
import { AppState } from '../../app.reducer';
import * as AuthAction from '../actions/auth.action';
import { AuthDTO } from '../models/auth.dto';
import { AuthService } from '../services/auth.service';

type LoginFormModel = {
  email: FormControl<string>;
  password: FormControl<string>;
};

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  // TODO 19
  loginUser: AuthDTO;
  email: FormControl<string>;
  password: FormControl<string>;
  loginForm: FormGroup<LoginFormModel>;

  isValidForm: boolean | null;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private sharedService: SharedService,
    private router: Router,
    private store: Store<AppState>,
  ) {
    // TODO 20

    this.loginUser = new AuthDTO('', '', '', '');
    this.isValidForm = null;

    this.email = new FormControl(this.loginUser.email, {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    });

    this.password = new FormControl(this.loginUser.password, {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(16),
      ],
    });

    this.loginForm = this.formBuilder.group({
      email: this.email,
      password: this.password,
    });
  }

  ngOnInit(): void {}

  login(): void {
    this.isValidForm = false;
    if (this.loginForm.invalid) {
      return;
    }

    this.isValidForm = true;

    let responseOK = false;
    let errorResponse: any;

    const { email, password } = this.loginForm.getRawValue();

    this.loginUser.email = email;
    this.loginUser.password = password;

    this.authService
      .login(this.loginUser)
      .pipe(
        finalize(async () => {
          await this.sharedService.managementToast(
            'loginFeedback',
            responseOK,
            errorResponse,
          );

          if (responseOK) {
            this.router.navigateByUrl('home');
          }
        }),
      )
      .subscribe(
        (authToken) => {
          responseOK = true;
          this.loginUser.user_id = authToken.user_id;
          this.loginUser.access_token = authToken.access_token;

          // Save token to Store
          this.store.dispatch(
            AuthAction.login({ credentials: this.loginUser }),
          );
        },
        (error: HttpErrorResponse) => {
          responseOK = false;
          errorResponse = error.error;

          this.sharedService.errorLog(errorResponse);
        },
      );
  }
}
