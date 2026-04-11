import { ActionReducerMap } from '@ngrx/store';
import * as auth from './Auth/reducers';

export interface AppState {
  auth: auth.AuthState;
}

export const appReducers: ActionReducerMap<AppState> = {
  auth: auth.authReducer,
};
