import { useEffect } from 'react';
import AppRouter from './routing/AppRouter';
import { ToastContainer } from 'react-toastify';
import { useAppDispatch } from '@/shared/hooks/hooksRedux';
import { refreshTokensThunk } from '@/entities/user/api/UserApi';
import AIChatWidget from '@/widgets/AIChatWidget/AIChatWidget';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // вызываем thunk для обновления токенов и автоматической реаутентификации пользователя
    dispatch(refreshTokensThunk());
  }, []);
  
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} className="!top-20 !right-4"/>
      <AppRouter />
      <AIChatWidget />
    </>
  );
}

export default App;
