import SignUpForm from '@/features/SignUpForm/SignUpForm'
import SignInForm from '@/features/SignInForm/SignInForm'
import React, { useState } from 'react'

export default function AuthPage() {

  const [isSignIn, setIsSignIn] = useState(true);
  return (
    <div>
      {/* Переключатель */}
      <div className="flex justify-center mb-2">
        <button
          className={`px-6 py-3 font-bold focus:outline-none ${isSignIn ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-800'}`}
          onClick={() => setIsSignIn(true)}
        >
          Авторизация
        </button>
        <button
          className={`px-6 py-3 font-bold focus:outline-none ${!isSignIn ? 'bg-primary text-white' : 'bg-gray-200 dark:bg-gray-800'}`}
          onClick={() => setIsSignIn(false)}
        >
          Регистрация
        </button>
      </div>

      {/* Отображение формы */}
      {isSignIn ? <SignInForm /> : <SignUpForm />}
    </div>
  )
}
