import { createAction, props } from '@ngrx/store';
import { AuthDTO } from '../models/auth.dto';

export const login = createAction(
  '[Auth] Login',
  props<{ credentials: AuthDTO }>(),
);

export const logout = createAction('[Auth] Logout');
