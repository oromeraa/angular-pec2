import { Action, createReducer, on } from '@ngrx/store';
import * as AuthActions from '../actions';
import { AuthDTO } from '../models/auth.dto';

export const initialState: AuthState = {
  credentials: new AuthDTO('', '', '', ''),
  loading: false,
  loaded: false,
  error: null,
};

export interface AuthState {
  credentials: AuthDTO;
  loading: boolean;
  loaded: boolean;
  error: any;
}

const _authReducer = createReducer(
  initialState,

  on(AuthActions.login, (state, { credentials }) => ({
    ...state,
    credentials: credentials,
    loading: true,
    loaded: false,
    error: null,
  })),

  on(AuthActions.logout, (state) => ({
    ...state,
    credentials: new AuthDTO('', '', '', ''),
    loading: false,
    loaded: false,
    error: null,
  })),
);

export function authReducer(state: AuthState | undefined, action: Action) {
  return _authReducer(state, action);
}
