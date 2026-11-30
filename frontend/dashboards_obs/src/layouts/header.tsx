import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/pillNave/index.tsx'; // confirme se este é o arquivo com o código novo
import { Footer } from '../components/Footer/index.tsx';

export function Layout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header
        title="Observatório de Turismo"
        currentPath={location.pathname}
      />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}