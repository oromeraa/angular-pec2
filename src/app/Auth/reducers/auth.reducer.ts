import { Action, createReducer, on } from '@ngrx/store';
import * as AuthAction from '../actions';
import { AuthDTO } from '../models/auth.dto';
export interface AuthState {
  credentials: AuthDTO;
  loading: boolean;
  loaded: boolean;
  error: any;
}

export const initialState: AuthState = {
  credentials: new AuthDTO('', '', '', ''),
  loading: false,
  loaded: false,
  error: null,
};

const _authReducer = createReducer(
  initialState,

  on(AuthAction.login, (state, { credentials }) => ({
    ...state,
    credentials: credentials,
    loading: false,
    loaded: true,
    error: null,
  })),

  on(AuthAction.logout, (state) => ({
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
