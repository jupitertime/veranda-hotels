import Header from '@/widgets/Header/Header'
import React from 'react'
import { Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-background-light dark:bg-background-dark"> {/* items-center */}
      <Header />
      <main className="pt-10 w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto"> {/* Центрируем и основной контент */}
        <Outlet />
      </main>
    </div>
  );
}
