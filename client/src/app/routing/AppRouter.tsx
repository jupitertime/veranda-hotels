import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';
import React from 'react';
import { Route, Routes } from 'react-router';
import Layout from '../Layout/Layout';
import MainPage from '@/pages/MainPage/MainPage';
import AuthPage from '@/pages/AuthPage/AuthPage';
import ProfilePage from '@/pages/ProfilePage/ProfilePage';
// import PropertySearchPage from '@/pages/PropertySearchPage/PropertySearchPage';
import PropertySearchPage from '@/pages/PropertySearchPage/PropertySearchPage';
import FavoritesPage from '@/pages/FavoritesPage/FavoritesPage';
import MyReviewsPage from '@/pages/MyReviewsPage/MyReviewsPage';
import BookingsPage from '@/pages/BookingsPage/BookingsPage';
import WriteReviewPage from '@/pages/WriteReviewPage/WriteReviewPage';
import PropertyDetailPage from '@/pages/PropertyDetailPage/PropertyDetailPage';
import NotificationsPage from '@/pages/NotificationsPage/NotificationsPage';
import ChatPage from '@/pages/ChatPage/ChatPage';
import CreateProperty from '@/pages/CreateProperty/CreateProperty';

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={CLIENT_ROUTES.MAIN} element={<MainPage />}/>
        <Route path={CLIENT_ROUTES.SEARCH} element={<PropertySearchPage />} />
        <Route path={CLIENT_ROUTES.PROPERTY_ID} element={<PropertyDetailPage />} />
        <Route path={CLIENT_ROUTES.AUTH} element={<AuthPage />}/>
        <Route path={CLIENT_ROUTES.PROFILE} element={<ProfilePage />}/>
        <Route path={CLIENT_ROUTES.FAVORITES} element={<FavoritesPage />}/>
        <Route path={CLIENT_ROUTES.MY_REVIEWS} element={<MyReviewsPage />}/>
        <Route path={CLIENT_ROUTES.BOOKINGS} element={<BookingsPage />}/>
        <Route path={CLIENT_ROUTES.WRITE_REVIEW} element={<WriteReviewPage />}/>
        <Route path={CLIENT_ROUTES.NOTIFICATIONS} element={<NotificationsPage />}/>
        <Route path={CLIENT_ROUTES.CHAT} element={<ChatPage />}/>
        <Route path={CLIENT_ROUTES.CREATE_PROPERTY} element={<CreateProperty />} />
      </Route>
    </Routes>
  );
}
