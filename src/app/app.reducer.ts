import { ActionReducerMap } from '@ngrx/store';
import * as authReducer from './Auth/reducers';

export interface AppState {
  auth: authReducer.AuthState;
}

export const appReducers: ActionReducerMap<AppState> = {
  auth: authReducer.authReducer,
};
