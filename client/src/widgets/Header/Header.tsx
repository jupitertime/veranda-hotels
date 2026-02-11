import { signOutThunk } from '@/entities/user/api/UserApi';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { toast } from 'react-toastify';
import SearchBar from '@/components/searchBar';
import { fetchNotifications } from '@/entities/notification/api/NotificationApi';

export default function Header() {
  const isLogged = useAppSelector((state) => state.user.isLogged);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const user = useAppSelector((state) => state.user.user);
  const unreadNotifications = useAppSelector((s) =>
    (s as any)?.notifications?.items?.filter((n: any) => !n.is_read)?.length || 0
  );

  // Показываем поисковую строку только на странице поиска
  const isSearchPage = location.pathname === CLIENT_ROUTES.SEARCH;

  useEffect(() => {
    if (!isLogged) return;
    dispatch(fetchNotifications());
    const id = setInterval(() => {
      dispatch(fetchNotifications());
    }, 30000);
    return () => clearInterval(id);
  }, [dispatch, isLogged]);

  const signOut = async () => {
    try {
      await dispatch(signOutThunk()).unwrap();
      toast.success('Вы успешно вышли');
      navigate('/');
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      // Просто закрываем меню при любом клике
      setIsDropdownOpen(false);
    };

    if (isDropdownOpen) {
      // Добавляем обработчик только когда меню открыто
      document.addEventListener('click', handleClick);
    }

    return () => {
      // Удаляем при размонтировании
      document.removeEventListener('click', handleClick);
    };
  }, [isDropdownOpen]);

  const serverUrl = import.meta.env.VITE_API || 'http://localhost:3000';
  const getAvatarUrl = (avatarPath: string | undefined) => {
  if (!avatarPath) return null;
  
  // Если аватар уже полный URL
  if (avatarPath.startsWith('http') || avatarPath.startsWith('https') || avatarPath.startsWith('//')) {
    return avatarPath;
  }
  
  // Если путь начинается с /, значит это путь от корня сервера
  if (avatarPath.startsWith('/')) {
    return `${serverUrl}${avatarPath}`;
  }
  
  // Если путь не начинается с /, добавляем /
  return `${serverUrl}/${avatarPath}`;
};

  return (
    <>
      {isLogged ? (
        <>
          {user?.role === 'admin' && (
            <header className="sticky top-0 z-50 w-full bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
              <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20 gap-4">
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ cursor: 'pointer' }}
                      >
                        holiday_village
                      </span>
                    </div>
                    <a
                      className="text-2xl font-bold text-primary tracking-tight hover:opacity-80 transition-opacity"
                      onClick={() => navigate('/')}
                      style={{ cursor: 'pointer' }}
                    >
                      Veranda
                    </a>
                  </div>

                  {/* Поисковая строка (только на странице поиска) */}
                  {isSearchPage && (
                    <div className="flex-1 max-w-2xl mx-4 hidden md:block">
                      <SearchBar />
                    </div>
                  )}

                  <nav className="hidden lg:flex items-center gap-5">
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.FAVORITES);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        favorite
                      </span>
                      <span className="text-[12px] font-bold">Избранное</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer relative"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.CHAT);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        chat
                      </span>
                      <span className="text-[12px] font-bold">Чат</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.NOTIFICATIONS);
                      }}
                    >
                      <span className="relative">
                        <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                          notifications
                        </span>
                        {unreadNotifications > 0 && (
                          <span style={{ position: 'absolute', top: -8, right: -12 }} className="rounded-full bg-red-600 text-white text-[11px] px-1.5 py-0.5 shadow ring-2 ring-white">
                            {unreadNotifications}
                          </span>
                        )}
                      </span>
                      <span className="text-[12px] font-bold">Уведомления</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.MY_REVIEWS);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        rate_review
                      </span>
                      <span className="text-[12px] font-bold">Мои отзывы</span>
                    </a>
                    <div className="relative">
                      <a
                        className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-white/10 group"

                      >
                        <div className="hidden md:block text-right">
                          <button
                            className="text-sm font-bold leading-none group-hover:text-primary dark:bg-background-dark border-none"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                          >
                            {user?.username}
                          </button>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            Профиль
                          </p>
                        </div>
                        <div className="relative rounded-full p-0.5 border-2 border-transparent group-hover:border-primary">
                          <button
                            className="h-10 w-10 rounded-full shadow-sm overflow-hidden flex items-center justify-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                            style={{
                              width: '40px',
                              height: '40px',
                              minWidth: '40px',
                              minHeight: '40px',
                              // Если есть аватар - показываем его, если нет - градиент
                              backgroundImage: user?.avatar
                                ? `url(${serverUrl}${user.avatar})`
                                : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              backgroundRepeat: 'no-repeat',
                            }}
                          >
                            {!user?.avatar && (
                              <span className="material-symbols-outlined text-white text-xl">
                                person
                              </span>
                            )}
                          </button>
                        </div>
                      </a>

                      {isDropdownOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                          <button className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3">
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Привет, {user?.username}</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={() => navigate(CLIENT_ROUTES.PROFILE)}
                          >
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Перейти в профиль</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={signOut}
                          >
                            <span className="material-symbols-outlined text-lg">
                              logout
                            </span>
                            <span>Выйти</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </nav>
                  <div className="flex items-center gap-2 lg:hidden">
                    <button className="flex size-10 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-surface-dark transition-colors text-gray-900 dark:text-white md:hidden">
                      <span className="material-symbols-outlined text-2xl">search</span>
                    </button>
                    <button className="size-10 overflow-hidden rounded-full border-2 border-surface-dark">
                      <img
                        alt="User Profile"
                        className="h-full w-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3KcsgCyGLAlSLKkHSiFGczIwCQHIpeTWmtYFCqB-mj9n-qOscINoiKYhuKzMXHVzE2K6CH90pVdbqW17XWwf72mU9ahRFAPTNWKrpIdZt2aFeRAA8oEwbWC-YiElC0XmdDY3leGK8vnDxEi0vWVAOgx9CVWl4oxbwKw2AoMEuWeTOSQK6VdN5SzPbXKP7CpeixxzM1VYLXNv4Y187a2_FjhrbrT44k4BVEAomNBDpmpffj_W4uPIpwPdyCm6tJtTSWqcEl5QzRlA"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </header>
          )}

          {user?.role === 'owner' && (
            <header className="sticky top-0 z-50 w-full bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
              <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20 gap-4">
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ cursor: 'pointer' }}
                      >
                        holiday_village
                      </span>
                    </div>
                    <a
                      className="text-2xl font-bold text-primary tracking-tight hover:opacity-80 transition-opacity"
                      onClick={() => navigate('/')}
                      style={{ cursor: 'pointer' }}
                    >
                      Veranda
                    </a>
                  </div>

                  {/* Поисковая строка (только на странице поиска) */}
                  {isSearchPage && (
                    <div className="flex-1 max-w-2xl mx-4 hidden md:block">
                      <SearchBar />
                    </div>
                  )}

                  <nav className="hidden lg:flex items-center gap-5">
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.FAVORITES);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        favorite
                      </span>
                      <span className="text-[12px] font-bold">Избранное</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer relative"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.CHAT);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        chat
                      </span>
                      <span className="text-[12px] font-bold">Чат</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.NOTIFICATIONS);
                      }}
                    >
                      <span className="relative">
                        <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                          notifications
                        </span>
                        {unreadNotifications > 0 && (
                          <span style={{ position: 'absolute', top: -8, right: -12 }} className="rounded-full bg-red-600 text-white text-[11px] px-1.5 py-0.5 shadow ring-2 ring-white">
                            {unreadNotifications}
                          </span>
                        )}
                      </span>
                      <span className="text-[12px] font-bold">Уведомления</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.MY_REVIEWS);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        rate_review
                      </span>
                      <span className="text-[12px] font-bold">Мои отзывы</span>
                    </a>
                    <div className="relative">
                      <a
                        className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-white/10 group"

                      >
                        <div className="hidden md:block text-right">
                          <button
                            className="text-sm font-bold leading-none group-hover:text-primary dark:bg-background-dark border-none"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                          >
                            {user?.username}
                          </button>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            Профиль
                          </p>
                        </div>
                        <div className="relative rounded-full p-0.5 border-2 border-transparent group-hover:border-primary">
                          <button
                            className="h-10 w-10 rounded-full shadow-sm overflow-hidden flex items-center justify-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                            style={{
                              width: '40px',
                              height: '40px',
                              minWidth: '40px',
                              minHeight: '40px',
                              // Если есть аватар - показываем его, если нет - градиент
                              backgroundImage: user?.avatar
                                ? `url(${getAvatarUrl(user?.avatar)})`
                                : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              backgroundRepeat: 'no-repeat',
                            }}
                          >
                            {!user?.avatar && (
                              <span className="material-symbols-outlined text-white text-xl">
                                person
                              </span>
                            )}
                          </button>
                        </div>
                      </a>

                      {isDropdownOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                          <button className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3">
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Привет, {user?.username}</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={() => navigate(CLIENT_ROUTES.PROFILE)}
                          >
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Перейти в профиль</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={signOut}
                          >
                            <span className="material-symbols-outlined text-lg">
                              logout
                            </span>
                            <span>Выйти</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </nav>
                  <div className="flex items-center gap-2 lg:hidden">
                    <button className="flex size-10 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-surface-dark transition-colors text-gray-900 dark:text-white md:hidden">
                      <span className="material-symbols-outlined text-2xl">search</span>
                    </button>
                    <button className="size-10 overflow-hidden rounded-full border-2 border-surface-dark">
                      <img
                        alt="User Profile"
                        className="h-full w-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3KcsgCyGLAlSLKkHSiFGczIwCQHIpeTWmtYFCqB-mj9n-qOscINoiKYhuKzMXHVzE2K6CH90pVdbqW17XWwf72mU9ahRFAPTNWKrpIdZt2aFeRAA8oEwbWC-YiElC0XmdDY3leGK8vnDxEi0vWVAOgx9CVWl4oxbwKw2AoMEuWeTOSQK6VdN5SzPbXKP7CpeixxzM1VYLXNv4Y187a2_FjhrbrT44k4BVEAomNBDpmpffj_W4uPIpwPdyCm6tJtTSWqcEl5QzRlA"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </header>
          )}

          {user?.role === 'client' && (
            <header className="sticky top-0 z-50 w-full bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
              <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20 gap-4">
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ cursor: 'pointer' }}
                      >
                        holiday_village
                      </span>
                    </div>
                    <a
                      className="text-2xl font-bold text-primary tracking-tight hover:opacity-80 transition-opacity"
                      onClick={() => navigate('/')}
                      style={{ cursor: 'pointer' }}
                    >
                      Veranda
                    </a>
                  </div>

                  {/* Поисковая строка (только на странице поиска) */}
                  {isSearchPage && (
                    <div className="flex-1 max-w-2xl mx-4 hidden md:block">
                      <SearchBar />
                    </div>
                  )}

                  <nav className="hidden lg:flex items-center gap-5">
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.FAVORITES);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        favorite
                      </span>
                      <span className="text-[12px] font-bold">Избранное</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer relative"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.CHAT);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        chat
                      </span>
                      <span className="text-[12px] font-bold">Чат</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.NOTIFICATIONS);
                      }}
                    >
                      <span className="relative">
                        <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                          notifications
                        </span>
                        {unreadNotifications > 0 && (
                          <span style={{ position: 'absolute', top: -8, right: -12 }} className="rounded-full bg-red-600 text-white text-[11px] px-1.5 py-0.5 shadow ring-2 ring-white">
                            {unreadNotifications}
                          </span>
                        )}
                      </span>
                      <span className="text-[12px] font-bold">Уведомления</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.BOOKINGS);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        house
                      </span>
                      <span className="text-[12px] font-bold">Мои бронирования</span>
                    </a>
                    <a
                      className="flex flex-col items-center justify-center px-3 py-2 rounded-xl text-gray-500 hover:text-primary hover:bg-gray-100 dark:hover:bg-surface-dark transition-all group cursor-pointer"

                      onClick={(e) => {
                        e.preventDefault();
                        navigate(CLIENT_ROUTES.MY_REVIEWS);
                      }}
                    >
                      <span className="material-symbols-outlined mb-0.5 group-hover:-translate-y-0.5 transition-transform text-[22px]">
                        rate_review
                      </span>
                      <span className="text-[12px] font-bold">Мои отзывы</span>
                    </a>
                    <div className="relative">
                      <a
                        className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-white/10 group cursor-pointer"
                      >
                        <div className="hidden md:block text-right">
                          <button
                            className="text-sm font-bold leading-none group-hover:text-primary dark:bg-background-dark border-none "
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                          >
                            {user?.username}
                          </button>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            Профиль
                          </p>
                        </div>
                        <div className="relative rounded-full p-0.5 border-2 border-transparent group-hover:border-primary">
                          <button
                            className="h-10 w-10 rounded-full shadow-sm overflow-hidden flex items-center justify-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsDropdownOpen(!isDropdownOpen);
                            }}
                            style={{
                              width: '40px',
                              height: '40px',
                              minWidth: '40px',
                              minHeight: '40px',
                              // Если есть аватар - показываем его, если нет - градиент
                              backgroundImage: user?.avatar
                                ? `url(${serverUrl}${user.avatar})`
                                : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              backgroundRepeat: 'no-repeat',
                            }}
                          >
                            {!user?.avatar && (
                              <span className="material-symbols-outlined text-white text-xl">
                                person
                              </span>
                            )}
                          </button>
                        </div>
                      </a>

                      {isDropdownOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                          <button className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3">
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Привет, {user?.username}</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={() => navigate(CLIENT_ROUTES.PROFILE)}
                          >
                            <span className="material-symbols-outlined text-lg">
                              person
                            </span>
                            <span>Перейти в профиль</span>
                          </button>
                          <button
                            className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                            onClick={signOut}
                          >
                            <span className="material-symbols-outlined text-lg">
                              logout
                            </span>
                            <span>Выйти</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </nav>
                  <div className="flex items-center gap-2 lg:hidden">
                    <button className="flex size-10 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-surface-dark transition-colors text-gray-900 dark:text-white md:hidden">
                      <span className="material-symbols-outlined text-2xl">search</span>
                    </button>
                    <button className="size-10 overflow-hidden rounded-full border-2 border-surface-dark">
                      <img
                        alt="User Profile"
                        className="h-full w-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3KcsgCyGLAlSLKkHSiFGczIwCQHIpeTWmtYFCqB-mj9n-qOscINoiKYhuKzMXHVzE2K6CH90pVdbqW17XWwf72mU9ahRFAPTNWKrpIdZt2aFeRAA8oEwbWC-YiElC0XmdDY3leGK8vnDxEi0vWVAOgx9CVWl4oxbwKw2AoMEuWeTOSQK6VdN5SzPbXKP7CpeixxzM1VYLXNv4Y187a2_FjhrbrT44k4BVEAomNBDpmpffj_W4uPIpwPdyCm6tJtTSWqcEl5QzRlA"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </header>
          )}
        </>
      ) : (
        <header className="sticky top-0 z-50 w-full bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20 gap-4">
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                      <span
                        className="material-symbols-outlined text-2xl"
                        style={{ cursor: 'pointer' }}
                      >
                        holiday_village
                      </span>
                    </div>
                <a
                  className="text-2xl font-bold text-primary tracking-tight"
                  onClick={() => navigate('/')}
                  style={{ cursor: 'pointer' }}
                >
                  Veranda
                </a>
              </div>
              <nav className="hidden lg:flex items-center gap-5">
                <div className="relative">
                  <button
                    className="rounded-full overflow-hidden border border-gray-200 dark:border-gray-700 hover:ring-2 hover:ring-primary transition-all bg-gray-200 dark:bg-gray-800"
                    onClick={() => {
                      navigate('/auth');
                    }}
                  >
                    Sign In
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-surface-dark rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                      <button
                        className="w-full px-4 py-3 text-left bg-white dark:bg-surface-dark flex items-center gap-3"
                        onClick={() => navigate(CLIENT_ROUTES.AUTH)}
                      >
                        <span className="material-symbols-outlined text-lg">person</span>
                        <span>Войти</span>
                      </button>
                    </div>
                  )}
                </div>
              </nav>
              <div className="flex items-center gap-2 lg:hidden">
                <button className="flex size-10 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-surface-dark transition-colors text-gray-900 dark:text-white md:hidden">
                  <span className="material-symbols-outlined text-2xl">search</span>
                </button>
                <button className="size-10 overflow-hidden rounded-full border-2 border-surface-dark">
                  <img
                    alt="User Profile"
                    className="h-full w-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3KcsgCyGLAlSLKkHSiFGczIwCQHIpeTWmtYFCqB-mj9n-qOscINoiKYhuKzMXHVzE2K6CH90pVdbqW17XWwf72mU9ahRFAPTNWKrpIdZt2aFeRAA8oEwbWC-YiElC0XmdDY3leGK8vnDxEi0vWVAOgx9CVWl4oxbwKw2AoMEuWeTOSQK6VdN5SzPbXKP7CpeixxzM1VYLXNv4Y187a2_FjhrbrT44k4BVEAomNBDpmpffj_W4uPIpwPdyCm6tJtTSWqcEl5QzRlA"
                  />
                </button>
              </div>
            </div>
          </div>
        </header>
      )}
    </>
  );
}
