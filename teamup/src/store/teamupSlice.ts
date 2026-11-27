import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types';

export const TOKEN_STORAGE_KEY = 'teamup_token';
const UI_PREFS_STORAGE_KEY = 'teamup_ui_prefs';

interface UiPrefs {
  theme: 'light' | 'dark';
  lang: 'az' | 'en';
}

interface TeamUpState {
  token: string | null;
  user: User | null;
  theme: 'light' | 'dark';
  lang: 'az' | 'en';
}

function loadUiPrefs(): UiPrefs {
  try {
    const raw = localStorage.getItem(UI_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UiPrefs>;
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        lang: parsed.lang === 'en' ? 'en' : 'az',
      };
    }
  } catch {
    // ignore
  }
  return { theme: 'light', lang: 'az' };
}

function saveUiPrefs(prefs: UiPrefs) {
  try {
    localStorage.setItem(UI_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

function loadToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

const uiPrefs = loadUiPrefs();

const initialState: TeamUpState = {
  token: loadToken(),
  user: null,
  theme: uiPrefs.theme,
  lang: uiPrefs.lang,
};

const teamupSlice = createSlice({
  name: 'teamup',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      saveUiPrefs({ theme: state.theme, lang: state.lang });
    },

    toggleLanguage: (state) => {
      state.lang = state.lang === 'az' ? 'en' : 'az';
      saveUiPrefs({ theme: state.theme, lang: state.lang });
    },

    setCredentials: (
      state,
      action: PayloadAction<{ token: string; user: User }>
    ) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, action.payload.token);
      } catch {
        // ignore
      }
    },

    setCurrentUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },

    clearAuth: (state) => {
      state.token = null;
      state.user = null;
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
    },
  },
});

export const {
  toggleTheme,
  toggleLanguage,
  setCredentials,
  setCurrentUser,
  clearAuth,
} = teamupSlice.actions;

export default teamupSlice.reducer;
