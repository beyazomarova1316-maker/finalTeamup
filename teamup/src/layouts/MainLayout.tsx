import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Menu, Rocket } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAppSelector } from '../store/store';
import { useGetMeQuery } from '../store/apiSlice';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { token, user } = useAppSelector((state) => state.teamup);
  const { isLoading, isFetching } = useGetMeQuery(undefined, {
    skip: !token || Boolean(user),
  });

  if (token && !user && (isLoading || isFetching)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF5FA]">
        <span className="loading loading-spinner loading-lg text-[#78436B]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFF5FA]">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FFF5FA]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#D9A6C3]/40 px-4 sm:px-6 flex items-center justify-between lg:hidden sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-[#301934] hover:bg-[#FFF5FA]"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-[#301934]">
            <Rocket className="w-5 h-5 text-[#78436B]" />
            TeamUp
          </Link>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
