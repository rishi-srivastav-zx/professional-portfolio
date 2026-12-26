import { useEffect } from 'react';
import { RouterProvider, useRouter } from './lib/router';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

function AppRoutes() {
  const { pathname, hash, navigate } = useRouter();

  // Keep "/" seamlessly aligned to Services view on first load
  useEffect(() => {
    if (pathname === '/') {
      navigate(`/services${hash}`, { replace: true });
    }
  }, [pathname, hash, navigate]);

  const renderPage = () => {
    if (pathname === '/' || pathname === '/services') {
      return <ServicesPage />;
    }
    if (pathname === '/work') {
      return <WorkPage />;
    }
    if (pathname.startsWith('/work/')) {
      const slug = pathname.slice('/work/'.length).replace(/\/$/, '');
      return <ProjectDetailPage slug={slug} />;
    }
    if (pathname === '/about') {
      return <AboutPage />;
    }
    if (pathname === '/contact') {
      return <ContactPage />;
    }
    return <ServicesPage />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F7] text-[#18181B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-[#18181B] focus:px-4 focus:py-2 focus:text-sm focus:text-[#FAF9F7]"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
