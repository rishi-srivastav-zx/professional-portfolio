/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {RouterProvider, useRouter} from './lib/router';
import {Header} from './components/Header';
import {Footer} from './components/Footer';
import {PortfolioHomePage} from './pages/PortfolioHomePage';
import {BuyMeACoffeePage} from './pages/BuyMeACoffeePage';

function AppShell() {
  const {pathname} = useRouter();
  const isCoffeePage = pathname === '/buy-me-a-coffee';

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F6F4] text-[#0F0F0E]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0F0F0E] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#F6F6F4]"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        {isCoffeePage ? <BuyMeACoffeePage /> : <PortfolioHomePage />}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
