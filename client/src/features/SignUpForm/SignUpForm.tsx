import { signUpThunk } from '@/entities/user/api/UserApi';
import { UserValidator } from '@/entities/user/validation/UserValidator';
import { useAppDispatch } from '@/shared/hooks/hooksRedux';
import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'react-toastify';

export default function SignUpForm() {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
    role: 'client'
  });

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  console.log(formData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleChange = (role: string) => {
    setFormData({ ...formData, role });
  };

  const signUp = async (e) => {
    e.preventDefault();
    if (!formData.username) {
      toast.error('Введите имя пользователя');
      return;
    }
    if (!formData.phone) {
      toast.error('Введите номер телефона');
      return;
    }
    if (!formData.email) {
      toast.error('Введите email');
      return;
    }
    if (!formData.password) {
      toast.error('Введите пароль');
      return;
    }

    try {
      const { isValid, error } = UserValidator.validateSignUpData(formData);
      console.log(error);
      if (!isValid) {
        // console.log(error);
        toast.error(error);
        return;
      }
      const response = await dispatch(signUpThunk(formData)).unwrap();
      console.log(response);
      setFormData({
        username: '',
        email: '',
        password: '',
        phone: '',
        role: 'client'
      });
      toast.success('Успешная регистрация!');
      navigate('/');
    } catch (error) {
      toast.error(error?.payload?.message || error?.message);
    }
  };
  return (
    <>
      <div className="w-full max-w-[480px] min-h-[500px] flex flex-col relative shadow-2xl mx-auto my-auto">
        <button className="flex items-center justify-center size-10 rounded-full bg-white dark:bg-surface-dark transition-colors text-[#111618] dark:text-white mt-2"
        onClick={()=> navigate(-1)}>
        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
          arrow_back
        </span>
      </button>
        <div className="relative w-full h-40 overflow-hidden shrink-0 mt-4">
          <img
            alt="Cozy wooden cabin in the forest at night with warm lights"
            className="w-full h-full object-cover opacity-80"
            data-alt="Cozy wooden cabin in the forest at night with warm lights"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3ai2O7yAkXsgsk3PdE1W_chcSlC-vwdaiRBuQOmCLnUl8XOup-HRX8qcl0aCQcMrytTEFBWARqBN7r95bVTZiCyzOcZtAaS_i8TmuN8dk04wSSR9srMQxP-dsbfT4oIShRXtGkrc8aD_UzP07loyhuy70P6NleK-qMcaBYtQoAZ8-AwXl0elwwibHl_-f5c8UhCFYXV2tQm0xCTxi6umVDKTLO42MB9ytGZM6Ul4scUnwojFwl_jIUUrc8zbrg2_JYwEmSlG7icI"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background-light dark:from-background-dark to-transparent"></div>
        </div>
        <main className="flex-1 px-5 pb-8 -mt-6 relative z-0">
          <div className="mb-6">
            <h1 className="text-[32px] font-bold leading-tight mb-2 tracking-tight">
              Создать аккаунт
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-base">
              Найдите идеальное место для отдыха.
            </p>
          </div>
          <form className="flex flex-col gap-5" onSubmit={signUp}>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium leading-normal text-[#111618] dark:text-slate-200">
                Имя
              </span>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors material-symbols-outlined">
                  person
                </span>
                <input
                  className="form-input w-full h-14 rounded-xl border border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-slate-400 transition-all text-[#111618] dark:text-white"
                  placeholder="Введите ваше имя"
                  type="text"
                  name="username"
                  onChange={handleChange}
                />
              </div>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium leading-normal text-[#111618] dark:text-slate-200">
                Номер телефона
              </span>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors material-symbols-outlined">
                  call
                </span>
                <input
                  className="form-input w-full h-14 rounded-xl border border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-slate-400 transition-all text-[#111618] dark:text-white"
                  placeholder="Введите ваш номер телефона"
                  type="text"
                  name="phone"
                  onChange={handleChange}
                />
              </div>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium leading-normal text-[#111618] dark:text-slate-200">
                Электронная почта
              </span>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors material-symbols-outlined">
                  mail
                </span>
                <input
                  className="form-input w-full h-14 rounded-xl border border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-slate-400 transition-all text-[#111618] dark:text-white"
                  placeholder="example@mail.com"
                  type="email"
                  name="email"
                  onChange={handleChange}
                />
              </div>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium leading-normal text-[#111618] dark:text-slate-200">
                Пароль
              </span>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors material-symbols-outlined">
                  lock
                </span>
                <input
                  className="form-input w-full h-14 rounded-xl border border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark pl-12 pr-12 text-base focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-slate-400 transition-all text-[#111618] dark:text-white"
                  placeholder="••••••••"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  onChange={handleChange}
                />
                <button
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 bg-white dark:bg-surface-dark hover:text-white transition-colors"
                  type="button"
                  onClick={togglePasswordVisibility}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: '20px;' }}
                  >
                    visibility_off
                  </span>
                </button>
              </div>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium leading-normal text-[#111618] dark:text-slate-200">
                Выберите роль
              </span>
              <div className="flex gap-4">
                <button
                  type="button"
                  className={`flex-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                    formData.role === 'client'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark text-[#111618] dark:text-white hover:border-primary/50'
                  }`}
                  onClick={() => handleRoleChange('client')}
                >
                  <span className="material-symbols-outlined">
                    person
                  </span>
                  <span className="font-medium">Гость</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Ищу жилье
                  </span>
                </button>
                
                <button
                  type="button"
                  className={`flex-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                    formData.role === 'owner'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 dark:border-border-dark bg-white dark:bg-surface-dark text-[#111618] dark:text-white hover:border-primary/50'
                  }`}
                  onClick={() => handleRoleChange('owner')}
                >
                  <span className="material-symbols-outlined">
                    home
                  </span>
                  <span className="font-medium">Владелец</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Сдаю жилье
                  </span>
                </button>
              </div>
            </label>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Нажимая кнопку «Зарегистрироваться», вы соглашаетесь с нашей
              <a className="text-primary hover:underline font-medium" href="#">
                Политикой конфиденциальности
              </a>{' '}
              и
              <a className="text-primary hover:underline font-medium" href="#">
                Условиями использования
              </a>
              .
            </div>
            <button className="mt-2 w-full h-14 bg-primary hover:bg-sky-400 active:scale-[0.98] transition-all rounded-xl text-white font-bold text-lg shadow-[0_4px_12px_rgba(19,182,236,0.3)] flex items-center justify-center gap-2">
              <span>Зарегистрироваться</span>
            </button>
          </form>
        </main>
      </div>
    </>
  );
}
