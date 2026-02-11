import { createSlice } from '@reduxjs/toolkit';
import { initialUserState } from '../model';
import { deleteUserThunk, refreshTokensThunk, signInThunk, signOutThunk, signUpThunk, updateProfileThunk, uploadAvatarThunk, } from '../api/UserApi';


export const userSlice = createSlice({
    name: 'user',
    initialState: initialUserState,
    reducers: {},
    extraReducers(builder) {
        builder.addCase(uploadAvatarThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(uploadAvatarThunk.fulfilled, (state, action) => {
            state.isLoading = false
            state.isInitialized = true
            state.error = null
            state.user = action.payload
        });
        builder.addCase(uploadAvatarThunk.rejected, (state) => {
            state.isLoading = false
            state.error = null
        });
        builder.addCase(deleteUserThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(deleteUserThunk.fulfilled, (state) => {
            state.isLoading = false
            state.isInitialized = false
            state.isLogged = false
            state.error = null
            state.user = null
        });
        builder.addCase(deleteUserThunk.rejected, (state) => {
            state.isLoading = false
            state.error = null
        });
        builder.addCase(updateProfileThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(updateProfileThunk.fulfilled, (state, action) => {
            state.isLoading = false
            state.isInitialized = true
            state.error = null
            state.user = action.payload
        });
        builder.addCase(updateProfileThunk.rejected, (state) => {
            state.isLoading = false
            state.error = null
        });
        builder.addCase(refreshTokensThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(refreshTokensThunk.fulfilled, (state, action) => {
            state.isLoading = false
            state.isInitialized = true
            state.isLogged = true
            state.error = null
            state.user = action.payload
        });
        builder.addCase(refreshTokensThunk.rejected, (state) => {
            state.isLoading = false
            state.isInitialized = true
            state.user = null
            state.error = null
        });
        builder.addCase(signUpThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(signUpThunk.fulfilled, (state, action) => {
            state.isLoading = false
            state.isInitialized = true
            state.error = null
            state.isLogged = true
            state.user = action.payload
        });
        builder.addCase(signUpThunk.rejected, (state, action) => {
            state.isLoading = false
            state.user = null
            state.error = action.payload?.error || null
        });
        builder.addCase(signInThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(signInThunk.fulfilled, (state, action) => {
            state.isLoading = false
            state.isInitialized = true
            state.isLogged = true
            state.user = action.payload
            state.error = null
        });
        builder.addCase(signInThunk.rejected, (state, action) => {
            state.isLoading = false
            state.user = null
            state.error = action.payload?.message || null
        });
        builder.addCase(signOutThunk.pending, (state) => {
            state.isLoading = true
            state.error = null
        });
        builder.addCase(signOutThunk.fulfilled, (state) => {
            state.isLoading = false
            state.isInitialized = true
            state.isLogged = false
            state.user = null
            state.error = null
        });
        builder.addCase(signOutThunk.rejected, (state, action) => {
            state.isLoading = false
            state.user = null
            state.error = action.payload?.error || null
        });
    }
})

export const userReducer = userSlice.reducer


