import {
  deleteUserThunk,
  signOutThunk,
  updateProfileThunk,
  uploadAvatarThunk,
} from '@/entities/user/api/UserApi';
import type { ActiveSection, AdminProperty, AdminUser } from '@/entities/user/model';
import {
  approvePropertyThunk,
  deletePropertyThunk,
  fetchMyPropertiesThunk,
} from '@/entities/property/api/PropertyApi';
import { CLIENT_ROUTES } from '@/shared/enums/clientRouter';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/hooksRedux';
import { axiosInstance } from '@/shared/lib/axiosInstance';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';

export default function ProfilePage() {
  const user = useAppSelector((state) => state.user.user);
  const myProperties = useAppSelector((state) => state.property.myProperties);
  const myPropertiesLoading = useAppSelector(
    (state) => state.property.myPropertiesLoading,
  );
  const navigate = useNavigate();

  console.log(user, 'INPROFILE');

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const dispatch = useAppDispatch();
  const [activeSection, setActiveSection] = useState<ActiveSection>(
    user?.role === 'admin' ? 'user' : 'user',
  );
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: user?.id,
    username: '',
    email: '',
    phone: '',
  });
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [adminUsersLoaded, setAdminUsersLoaded] = useState(false);
  const [adminProperties, setAdminProperties] = useState<AdminProperty[]>([]);
  const [adminPropertiesLoading, setAdminPropertiesLoading] = useState(false);
  const [adminPropertiesLoaded, setAdminPropertiesLoaded] = useState(false);

  // const [ownerProperties, setOwnerProperties] = useState<OwnerProperty[]>([]);
  // const [ownerPropertiesLoading, setOwnerPropertiesLoading] = useState(false);
  // const [ownerPropertiesLoaded, setOwnerPropertiesLoaded] = useState(false);

  // Обработка выбора файла
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверка размера файла (1 МБ)
      if (file.size > 1024 * 1024) {
        toast.error('File size must be less than 1 MB');
        return;
      }

      // Проверка типа файла
      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
      ];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Invalid file type');
        return;
      }

      setSelectedFile(file);

      // Создаём превью
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadAvatar = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Пожалуйста выберите файл');
      return;
    }

    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      await dispatch(uploadAvatarThunk(formData)).unwrap();

      toast.success('Аватар успешно загружен');
      setSelectedFile(null);
    } catch (err: any) {
      toast.error(err?.payload?.message || err?.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const date = () => {
    if (!user || !user.created_at) return undefined;
    return new Date(user.created_at);
  };

  const date1 = date();
  const shortOptions: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  };
  const shortDate = new Intl.DateTimeFormat('ru-RU', shortOptions).format(date1);

  const openEditForm = () => {
    setIsEditing(true);
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const deleteUser = async () => {
    try {
      await dispatch(deleteUserThunk()).unwrap();
      toast.success('Пользователь успешно удален');
      navigate('/');
    } catch (error: any) {
      toast.error(error?.payload?.message || error?.message);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить свой профиль?')) {
      deleteUser();
    }
  };

  const signOut = async () => {
    try {
      await dispatch(signOutThunk()).unwrap();
      toast.success('Вы успешно вышли');
      navigate('/');
    } catch (error) {
      console.log(error);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const userId = user?.id;
    if (!userId || userId === 'undefined' || userId === 'null') {
      console.error('Невозможно обновить профиль: user.id некорректен', { userId });
      toast.error('Ошибка: пользователь не загружен');
      return;
    }
    if (/[a-zA-Zа-яА-Я]/.test(formData.phone)) {
      toast.error('Номер телефона не должен содержать буквы');
      return;
    }

    const digitsCount = formData.phone.replace(/\D/g, '').length;
    if (digitsCount !== 11) {
      toast.error('Номер должен содержать 11 цифр');
      return;
    }

    try {
      const response = await dispatch(updateProfileThunk(formData)).unwrap();
      console.log(response);
      toast.success('Профиль успешно обновлен');
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error?.payload?.message || error?.message);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      id: user?.id,
      username: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
  };

  const loadAdminUsers = async (): Promise<void> => {
    if (!user || user.role !== 'admin') return;

    console.log('=== LOAD ADMIN USERS ===');
    console.log('User role:', user?.role);
    console.log('VITE_API:', import.meta.env.VITE_API);
    console.log('Full URL will be:', `${import.meta.env.VITE_API}/admin/users`);

    setAdminUsersLoading(true);
    try {
      const res = await axiosInstance.get('/admin/users');
      console.log('Response received:', {
        status: res.status,
        data: res.data,
        fullResponse: res,
      });
      setAdminUsers(res.data?.data ?? []);
      setAdminUsersLoaded(true);
    } catch (error: any) {
      console.error('Error loading admin users:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        url: error?.config?.url,
      });
      toast.error(error?.response?.data?.message || 'Не удалось загрузить пользователей');
    } finally {
      setAdminUsersLoading(false); // ← ДОБАВЬТЕ ЭТУ СТРОКУ
    }
  };

  const handleDeleteProperty = async (id: string): Promise<void> => {
    if (!window.confirm('Удалить этот объект?')) return;
    try {
      await dispatch(deletePropertyThunk(id)).unwrap();
      setAdminProperties((prev) => prev.filter((p) => p.id !== id));
      toast.success('Объект удалён');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Ошибка при удалении объекта');
    }
  };

  const handleAdminDeleteUser = async (id: string): Promise<void> => {
    if (!window.confirm('Удалить этого пользователя?')) return;
    try {
      await axiosInstance.delete(`/admin/users/${id}`);
      setAdminUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success('Пользователь удалён');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Ошибка при удалении пользователя');
    }
  };

  const loadAdminProperties = async (): Promise<void> => {
    if (!user || user.role !== 'admin') return;
    setAdminPropertiesLoading(true);
    try {
      const res = await axiosInstance.get('/properties', {
        params: { page: 1, limit: 50 },
      });
      const data = res.data?.data;
      setAdminProperties(data?.properties ?? []);
      setAdminPropertiesLoaded(true);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Не удалось загрузить объекты');
    } finally {
      setAdminPropertiesLoading(false);
    }
  };

  const handleApproveProperty = async (id: string): Promise<void> => {
    if (!user || user.role !== 'admin') {
      toast.error('У вас нет прав администратора');
      return;
    }

    if (!window.confirm('Подтвердить это объявление?')) return;

    try {
      const response = await dispatch(approvePropertyThunk(id));
      console.log('Response:', response);

      setAdminProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_approved: true } : p)),
      );
      toast.success('Объявление подтверждено');
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || 'Ошибка при подтверждении объявления',
      );
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        id: user.id,
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (user?.avatar) {
      // Проверяем, содержит ли avatar уже полный URL
      const isFullUrl =
        user.avatar.startsWith('http') ||
        user.avatar.startsWith('https') ||
        user.avatar.startsWith('//');

      if (isFullUrl) {
        // Если это уже полный URL, используем как есть
        setPreviewUrl(user.avatar);
      } else {
        // Если это путь, добавляем базовый URL
        const avatarUrl = `${import.meta.env.VITE_API}${user.avatar}`;
        setPreviewUrl(avatarUrl);
      }
    } else {
      setPreviewUrl(null);
    }
  }, [user?.avatar]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <aside className="lg:col-span-3 space-y-6">
        <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 border border-gray-100 dark:border-white/5 shadow-xl shadow-black/5 dark:shadow-black/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-primary/20 to-blue-600/20"></div>

          <div className="relative flex flex-col items-center">
            {/* Кликабельный аватар */}
            <div className="relative mb-3 group">
              {/* Label оборачивает весь аватар */}
              <label htmlFor="avatar-upload" className="cursor-pointer block">
                <div className="relative">
                  {/* Аватар */}
                  <div className="bg-center bg-no-repeat bg-cover rounded-full h-28 w-28 border-[4px] border-white dark:border-surface-dark shadow-lg overflow-hidden">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Превью аватара"
                        className="w-full h-full object-cover"
                      />
                    ) : user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={`Аватар ${user.username}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                        <span className="material-symbols-outlined text-gray-400 text-4xl">
                          person
                        </span>
                      </div>
                    )}

                    {/* Наложение при наведении */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                        photo_camera
                      </span>
                    </div>

                    {/* Индикатор загрузки */}
                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                      </div>
                    )}
                  </div>

                  {/* Иконка edit */}
                  <div className="absolute bottom-1 right-1 bg-primary rounded-full p-1.5 border-4 border-white dark:border-surface-dark shadow-sm hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-white text-[16px] font-bold block">
                      {uploadingAvatar ? 'hourglass_top' : 'edit'}
                    </span>
                  </div>
                </div>
              </label>

              {/* Скрытый input */}
              <input
                id="avatar-upload"
                type="file"
                onChange={handleFileSelect}
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                className="hidden"
              />
            </div>

            <h1 className="text-2xl font-bold text-center">{user?.username}</h1>
            <p className="text-gray-500 dark:text-[#9db2b9] text-sm font-medium text-center mb-6">
              На сайте с {shortDate}
            </p>
            {selectedFile && !uploadingAvatar && (
              <div className="w-full mt-4 space-y-2">
                <button
                  onClick={() => {
                    const confirmUpload = window.confirm(
                      `Загрузить ${selectedFile.name}?`,
                    );
                    if (confirmUpload) {
                      handleUploadAvatar({
                        preventDefault: () => {},
                      } as React.MouseEvent);
                    }
                  }}
                  className="w-full bg-primary hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Загрузить аватар
                </button>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                    const fileInput = document.getElementById('avatar-upload');
                    if (fileInput) fileInput.value = '';
                  }}
                  className="w-full border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 font-medium py-2 px-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Отмена
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm">
          <div className="p-4 border-b border-gray-100 rounded-t-2xl dark:border-white/5 bg-gray-50/50 dark:bg-white/5">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">settings</span>
              Настройки
            </h3>
          </div>

          <div className="flex flex-col">
            {/* Для клиентов показываем инормацию о поезках и бронированиях */}
            {user?.role === 'client' && (
              <>
                <button
                  onClick={() => setActiveSection('trips')}
                  className={`flex items-center justify-between p-4 transition-colors border-b border-gray-50 dark:border-gray-500/20 group w-full text-left rounded-none focus:outline-none ${
                    activeSection === 'trips'
                      ? 'bg-blue-100 dark:bg-blue-900/30'
                      : 'bg-blue-50 dark:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                        activeSection === 'trips'
                          ? 'bg-primary text-white'
                          : 'bg-blue-50 dark:bg-white/5 text-primary group-hover:bg-primary group-hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined">calendar_month</span>
                    </div>
                    <span
                      className={`font-medium transition-transform ${
                        activeSection === 'trips'
                          ? 'translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    >
                      Информания о поездках
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </button>
              </>
            )}
            {user?.role === 'owner' && (
              <>
                <button
                  onClick={async () => {
                    setActiveSection('myProperties');
                    try {
                      await dispatch(fetchMyPropertiesThunk()).unwrap();
                    } catch (error: any) {
                      toast.error(
                        error?.payload?.message || 'Не удалось загрузить объекты',
                      );
                    }
                  }}
                  className={`flex items-center justify-between p-4 transition-colors border-b border-gray-50 dark:border-gray-500/20 group w-full text-left rounded-none focus:outline-none ${
                    activeSection === 'myProperties'
                      ? 'bg-blue-100 dark:bg-blue-900/30'
                      : 'bg-blue-50 dark:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                        activeSection === 'myProperties'
                          ? 'bg-primary text-white'
                          : 'bg-blue-50 dark:bg-white/5 text-primary group-hover:bg-primary group-hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined">home_work</span>
                    </div>
                    <span
                      className={`font-medium transition-transform ${
                        activeSection === 'myProperties'
                          ? 'translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    >
                      Мои объекты 
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <button
                  onClick={async () => {
                    setActiveSection('adminUsers');
                    if (!adminUsersLoaded && !adminUsersLoading) {
                      await loadAdminUsers();
                    }
                  }}
                  className={`flex items-center justify-between p-4 transition-colors border-b border-gray-50 dark:border-gray-500/20 group w-full text-left rounded-none focus:outline-none bg-blue-100 dark:bg-blue-900/30 ${
                    activeSection === 'adminUsers'
                      ? 'bg-blue-100 dark:bg-blue-900/30'
                      : 'bg-blue-50 dark:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                        activeSection === 'adminUsers'
                          ? 'bg-primary text-white'
                          : 'bg-blue-50 dark:bg-white/5 text-primary group-hover:bg-primary group-hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined">group</span>
                    </div>
                    <span
                      className={`font-medium transition-transform ${
                        activeSection === 'adminUsers'
                          ? 'translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    >
                      Все пользователи
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </button>

                <button
                  onClick={async () => {
                    setActiveSection('adminProperties');
                    if (!adminPropertiesLoaded && !adminPropertiesLoading) {
                      await loadAdminProperties();
                    }
                  }}
                  className={`flex items-center justify-between p-4 transition-colors border-b border-gray-50 dark:border-gray-500/20 group w-full text-left rounded-none focus:outline-none bg-blue-100 dark:bg-blue-900/30 ${
                    activeSection === 'adminProperties'
                      ? 'bg-blue-100 dark:bg-blue-900/30'
                      : 'bg-blue-50 dark:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                        activeSection === 'adminProperties'
                          ? 'bg-primary text-white'
                          : 'bg-blue-50 dark:bg-white/5 text-primary group-hover:bg-primary group-hover:text-white'
                      }`}
                    >
                      <span className="material-symbols-outlined">home_work</span>
                    </div>
                    <span
                      className={`font-medium transition-transform ${
                        activeSection === 'adminProperties'
                          ? 'translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    >
                      Действия с объектами
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">
                    chevron_right
                  </span>
                </button>
              </>
            )}

            <button
              onClick={() => setActiveSection('user')}
              className={`flex items-center justify-between p-4 transition-colors border-b border-gray-50 dark:border-gray-500/20 group w-full text-left rounded-none focus:outline-none ${
                activeSection === 'user'
                  ? 'bg-blue-100 dark:bg-blue-900/30'
                  : 'bg-blue-50 dark:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                    activeSection === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-blue-50 dark:bg-white/5 text-primary group-hover:bg-primary group-hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined">person</span>
                </div>
                <span
                  className={`font-medium transition-transform ${
                    activeSection === 'user'
                      ? 'translate-x-1'
                      : 'group-hover:translate-x-1'
                  }`}
                >
                  Личная информация
                </span>
              </div>
              <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-colors">
                chevron_right
              </span>
            </button>
            <button
              onClick={signOut}
              className="flex items-center justify-between p-4 transition-colors group w-full text-left rounded-t-none rounded-b-lg focus:outline-none bg-blue-50 dark:bg-white/10 hover:bg-red-100 dark:hover:bg-red-900/30"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 dark:bg-white/5 text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined">logout</span>
                </div>
                <span className="font-medium text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform">
                  Выйти из профиля
                </span>
              </div>
              <span className="material-symbols-outlined text-gray-300 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                chevron_right
              </span>
            </button>

            {/* Другие кнопки*/}
          </div>
        </div>
      </aside>

      <section className="lg:col-span-9 space-y-10">
        {activeSection === 'trips' && (
          <>
            {/* TripsInfo */}

            <div>
              <h3 className="text-2xl font-bold mb-4">Прошлые поездки</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* ... карточки прошлых поездок ... */}
              </div>
            </div>
          </>
        )}

        {activeSection === 'user' && (
          <div className="bg-white dark:bg-surface-dark rounded-3xl p-8 border border-gray-100 dark:border-white/5 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Личная информация</h2>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">edit</span>
                    Редактирование профиля
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Имя пользователя
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Введите ваше имя"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Электронная почта
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="example@mail.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Номер телефона
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="+7 (999) 999-99-99"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-primary hover:bg-blue-600 text-white font-bold py-3 rounded-lg transition-colors"
                  >
                    Сохранить изменения
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-600 font-bold py-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-black dark:hover:text-white transition-colors"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">badge</span>
                    Основная информация
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Имя пользователя
                      </p>
                      <p className="font-medium text-lg">{user?.username}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Email
                      </p>
                      <p className="font-medium text-lg">{user?.email}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Номер телефона
                      </p>
                      <p className="font-medium text-lg">{user?.phone}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Роль
                      </p>
                      <p className="font-medium text-lg capitalize">{user?.role}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">
                      calendar_month
                    </span>
                    Аккаунт
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Дата регистрации
                      </p>
                      <p className="font-medium">{shortDate}</p>
                    </div>
                  </div>
                </div>

                {!isEditing && (
                  <button
                    onClick={openEditForm}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    Редактировать профиль
                  </button>
                )}

                {user?.role !== 'admin' && (
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-lg transition-colors shadow-sm hover:shadow-md"
                  >
                    <span className="material-symbols-outlined text-lg">delete</span>
                    Удалить профиль
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {user?.role === 'owner' && activeSection === 'myProperties' && (
          <>
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-8 border border-gray-100 dark:border-white/5 shadow-lg">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Мои объекты недвижимости</h2>
                <button
                  onClick={() =>
                    navigate(CLIENT_ROUTES.CREATE_PROPERTY || '/create-property')
                  }
                  className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">add</span>
                  Добавить недвижимость
                </button>
              </div>

              {myPropertiesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-3 text-gray-600 dark:text-gray-400">
                    Загрузка...
                  </span>
                </div>
              ) : myProperties.length === 0 ? (
                <div className="text-center py-12">
                  <span className="material-symbols-outlined text-6xl text-gray-400 mb-4 block">
                    home_work
                  </span>
                  <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
                    У вас пока нет объектов недвижимости
                  </p>
                  <button
                    onClick={() =>
                      navigate(CLIENT_ROUTES.CREATE_PROPERTY || '/create-property')
                    }
                    className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                  >
                    Добавить первый объект
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="text-sm w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4">Фото</th>
                        <th className="text-left py-3 px-4">Название</th>
                        <th className="text-left py-3 px-4">Страна</th>
                        <th className="text-left py-3 px-4">Город</th>
                        <th className="text-left py-3 px-4 truncate max-w-[150px]">
                          Адрес
                        </th>
                        <th className="text-left py-3 px-4">Цена/ночь</th>
                        <th className="text-left py-3 px-4">Статус</th>
                        <th className="text-left py-3 px-4">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myProperties.map((property) => {
                        const photoUrl = property.main_photo
                          ? property.main_photo.startsWith('http')
                            ? property.main_photo
                            : `${import.meta.env.VITE_API}${property.main_photo}`
                          : null;
                        const location = property.location;
                        return (
                          <tr
                            key={property.id}
                            className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 px-4">
                              {photoUrl ? (
                                <img
                                  src={photoUrl}
                                  alt={property.title}
                                  className="w-16 h-16 object-cover rounded-lg"
                                />
                              ) : (
                                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                  <span className="material-symbols-outlined text-gray-400">
                                    image
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 font-medium">{property.title}</td>
                            <td className="py-3 px-4">{location?.country || '-'}</td>
                            <td className="py-3 px-4">{location?.city || '-'}</td>
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                              {property.address || location?.address || '-'}
                            </td>
                            <td className="py-3 px-4 font-semibold">
                              {Number(property.price_per_night).toLocaleString('ru-RU')} ₽
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap${
                                  (property as any).is_approved
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                }`}
                              >
                                {(property as any).is_approved
                                  ? 'Подтверждено'
                                  : 'На модерации'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                onClick={() => navigate(`/property/${property.id}`)}
                                className="text-primary hover:text-blue-600 text-xs font-semibold mr-3 mb-3"
                              >
                                Просмотр
                              </button>

                              <button
                                onClick={async () => {
                                  if (
                                    window.confirm(`Удалить объект "${property.title}"?`)
                                  ) {
                                    try {
                                      // Импортируйте deletePropertyThunk
                                      await dispatch(
                                        deletePropertyThunk(property.id),
                                      ).unwrap();
                                      toast.success('Объект успешно удален');
                                      // Обновляем список
                                      await dispatch(fetchMyPropertiesThunk()).unwrap();
                                    } catch (error: any) {
                                      toast.error(
                                        error?.payload?.message || error?.message,
                                      );
                                    }
                                  }
                                }}
                                className="text-red-600 hover:text-red-800 text-xs font-semibold px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors ml-3"
                              >
                                Удалить
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {user?.role === 'admin' && activeSection === 'adminUsers' && (
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-8 border border-gray-100 dark:border-white/5 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Пользователи</h2>
            {adminUsersLoading ? (
              <p>Загрузка...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3">Имя</th>
                      <th className="text-left py-2 px-3">Email</th>
                      <th className="text-left py-2 px-3">Телефон</th>
                      <th className="text-left py-2 px-3">Роль</th>
                      <th className="text-left py-2 px-3">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-gray-100 dark:border-gray-800"
                      >
                        <td className="py-2 px-3">{user.username}</td>
                        <td className="py-2 px-3">{user.email}</td>
                        <td className="py-2 px-3">{user.phone}</td>
                        <td className="py-2 px-3 capitalize">{user.role}</td>
                        <td className="py-2 px-3">
                          <button
                            onClick={() => handleAdminDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-800 text-xs font-semibold"
                          >
                            Удалить
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {user?.role === 'admin' && activeSection === 'adminProperties' && (
          <div className="bg-white dark:bg-surface-dark rounded-3xl p-8 border border-gray-100 dark:border-white/5 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Взаимодействия с объектами недвижимости</h2>
            {adminPropertiesLoading ? (
              <p>Загрузка...</p>
            ) : (
              <div className="overflow-x-auto -mx-2">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3">Название</th>
                      <th className="text-left py-2 px-3">Цена за ночь</th>
                      <th className="text-left py-2 px-3">Статус</th>
                      <th className="text-left py-2 px-3">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminProperties.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-gray-100 dark:border-gray-800"
                      >
                        <td className="py-2 px-3">{p.title}</td>
                        <td className="py-2 px-3">{p.price_per_night}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              p.is_approved
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            }`}
                          >
                            {p.is_approved ? 'Подтверждено' : 'Ожидает подтверждения'}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => navigate(`/property/${p.id}`)}
                              className="text-primary hover:text-blue-600 text-xs font-semibold"
                            >
                              Просмотр
                            </button>

                            {!p.is_approved && (
                              <button
                                onClick={() => handleApproveProperty(p.id)}
                                className="text-green-600 hover:text-green-800 text-xs font-semibold"
                              >
                                Подтвердить
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteProperty(p.id)}
                              className="text-red-600 hover:text-red-800 text-xs font-semibold"
                            >
                              Удалить
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
