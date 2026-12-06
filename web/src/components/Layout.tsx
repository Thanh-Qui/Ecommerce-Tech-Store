import { Outlet } from 'react-router'
import ChatWidget from './ChatWidget.tsx'
import Footer from './Footer.tsx'
import Header from './Header.tsx'

// Frame shared by every page: header on top, footer at the bottom
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {/* React Router renders the page that matches the current URL here */}
        <Outlet />
      </main>
      <Footer />
      {/* Floating chat button, on every shop page */}
      <ChatWidget />
    </div>
  )
}
