import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { post, get, del, fetchCsrfToken } from '../../config/api';

const initialState = {
  currentUser: null,
  error: null,
  loading: false,
  userPreferences: {
    notifications: {
      email: true,
      push: true
    },
    language: 'en'
  },
  authenticated: false,
  authInitialized: false
};

// Async thunks for user authentication
export const signIn = createAsyncThunk(
  'user/signIn',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      // First get CSRF token
      await fetchCsrfToken();
      
      const response = await post('/api/auth/signin', { email, password });
      
      if (!response.ok) {
        return rejectWithValue(response.data?.message || 'Sign in failed');
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signUp = createAsyncThunk(
  'user/signUp',
  async (userData, { rejectWithValue }) => {
    try {
      // First get CSRF token
      await fetchCsrfToken();
      
      const response = await post('/api/auth/signup', userData);
      
      if (!response.ok) {
        return rejectWithValue(response.data?.message || 'Sign up failed');
      }
      
      return response.data.user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signOut = createAsyncThunk(
  'user/signOut',
  async (_, { rejectWithValue }) => {
    try {
      // First get CSRF token
      await fetchCsrfToken();
      
      const response = await post('/api/auth/signout', {});
      
      if (!response.ok) {
        return rejectWithValue(response.data?.message || 'Sign out failed');
      }
      
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUser = createAsyncThunk(
  'user/updateUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await post('/api/user/update', userData);
      
      if (!response.ok) {
        return rejectWithValue(response.data?.message || 'Update failed');
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteUser = createAsyncThunk(
  'user/deleteUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await del('/api/user/delete');
      
      if (!response.ok) {
        return rejectWithValue(response.data?.message || 'Delete failed');
      }
      
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const validateSession = createAsyncThunk(
  'user/validateSession',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const response = await get('/api/user/profile');
      
      if (!response.ok) {
        if (response.status === 401) {
          // Clear user state on authentication failure
          dispatch(signOutUserSuccess());
        }
        return rejectWithValue(response.message || 'Session invalid');
      }
      
      return response.data;
    } catch (error) {
      console.error('Session validation error:', error);
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserPreferences = createAsyncThunk(
  'user/updatePreferences',
  async (preferences, { rejectWithValue }) => {
    try {
      const response = await post('/api/user/preferences', preferences);
      
      if (!response.ok) {
        return rejectWithValue('Failed to update preferences');
      }
      
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Sync actions for legacy support
    signInStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    signInSuccess: (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
      state.authenticated = true;
      
      // Extract user preferences if available
      if (action.payload?.preferences) {
        state.userPreferences = action.payload.preferences;
      }
    },
    signInFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.authenticated = false;
    },
    updateUserStart: (state) => {
      state.loading = true;
    },
    updateUserSuccess: (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
      
      // Extract user preferences if available
      if (action.payload?.preferences) {
        state.userPreferences = action.payload.preferences;
      }
    },
    updateUserFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    deleteUserStart: (state) => {
      state.loading = true;
    },
    deleteUserSuccess: (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
      state.authenticated = false;
    },
    deleteUserFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    signOutStart: (state) => {
      state.loading = true;
    },
    signOutSuccess: (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
      state.authenticated = false;
    },
    signOutFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    setLanguage: (state, action) => {
      state.userPreferences.language = action.payload;
    },
    setNotificationPreferences: (state, action) => {
      state.userPreferences.notifications = {
        ...state.userPreferences.notifications,
        ...action.payload
      };
    },
    authInitialized: (state) => {
      state.authInitialized = true;
    }
  },
  extraReducers: (builder) => {
    // Sign In
    builder.addCase(signIn.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(signIn.fulfilled, (state, action) => {
      state.currentUser = action.payload.user;
      state.loading = false;
      state.error = null;
      state.authenticated = true;
      
      // Extract user preferences if available
      if (action.payload.user?.preferences) {
        state.userPreferences = action.payload.user.preferences;
      }
    });
    builder.addCase(signIn.rejected, (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.authenticated = false;
    });
    
    // Sign Up
    builder.addCase(signUp.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(signUp.fulfilled, (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
      state.authenticated = true;
      
      // Extract user preferences if available
      if (action.payload?.preferences) {
        state.userPreferences = action.payload.preferences;
      }
    });
    builder.addCase(signUp.rejected, (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.authenticated = false;
    });
    
    // Sign Out
    builder.addCase(signOut.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(signOut.fulfilled, (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
      state.authenticated = false;
    });
    builder.addCase(signOut.rejected, (state, action) => {
      state.error = action.payload;
      state.loading = false;
      // Even if sign out fails on server, clear user from state for security
      state.currentUser = null;
      state.authenticated = false;
    });
    
    // Update User
    builder.addCase(updateUser.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(updateUser.fulfilled, (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
      
      // Extract user preferences if available
      if (action.payload?.preferences) {
        state.userPreferences = action.payload.preferences;
      }
    });
    builder.addCase(updateUser.rejected, (state, action) => {
      state.error = action.payload;
      state.loading = false;
    });
    
    // Delete User
    builder.addCase(deleteUser.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(deleteUser.fulfilled, (state) => {
      state.currentUser = null;
      state.loading = false;
      state.error = null;
      state.authenticated = false;
    });
    builder.addCase(deleteUser.rejected, (state, action) => {
      state.error = action.payload;
      state.loading = false;
    });
    
    // Validate Session
    builder.addCase(validateSession.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(validateSession.fulfilled, (state, action) => {
      state.currentUser = action.payload;
      state.loading = false;
      state.error = null;
      state.authenticated = true;
      state.authInitialized = true;
      
      // Extract user preferences if available
      if (action.payload?.preferences) {
        state.userPreferences = action.payload.preferences;
      }
    });
    builder.addCase(validateSession.rejected, (state) => {
      state.currentUser = null;
      state.loading = false;
      state.authenticated = false;
      state.authInitialized = true;
    });
    
    // Update User Preferences
    builder.addCase(updateUserPreferences.fulfilled, (state, action) => {
      state.userPreferences = action.payload.preferences;
    });
  }
});

export const {
  signInStart,
  signInSuccess,
  signInFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOutStart,
  signOutSuccess: signOutUserSuccess, // Aliased for backward compatibility
  signOutSuccess,
  signOutFailure: signOutUserFailure, // Aliased for backward compatibility
  signOutFailure,
  clearError,
  setLanguage,
  setNotificationPreferences,
  authInitialized
} = userSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.user.currentUser;
export const selectUserLoading = (state) => state.user.loading;
export const selectUserError = (state) => state.user.error;
export const selectIsAuthenticated = (state) => state.user.authenticated;
export const selectLanguage = (state) => state.user.userPreferences.language;
export const selectNotificationPreferences = (state) => state.user.userPreferences.notifications;
export const selectAuthInitialized = (state) => state.user.authInitialized;

export default userSlice.reducer;
