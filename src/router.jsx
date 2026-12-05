import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from './components/navigation/ProtectedRoute';
import { PublicOnlyRoute } from './components/navigation/PublicOnlyRoute';
import { AppLayout } from './layouts/AppLayout/AppLayout';
import { AuthLayout } from './layouts/AuthLayout/AuthLayout';
import { PublicLayout } from './layouts/PublicLayout/PublicLayout';
import { CadastrarAlimentoPage } from './pages/app/CadastrarAlimentoPage/CadastrarAlimentoPage';
import { CatalogoPage } from './pages/app/CatalogoPage/CatalogoPage';
import { FavoritosPage } from './pages/app/FavoritosPage/FavoritosPage';
import { MeuPerfilPage } from './pages/app/MeuPerfilPage/MeuPerfilPage';
import { MeusAlimentosEmpresaPage } from './pages/app/MeusAlimentosEmpresaPage/MeusAlimentosEmpresaPage';
import { MeusPedidosPage } from './pages/app/MeusPedidosPage/MeusPedidosPage';
import { SobreNosPage } from './pages/app/SobreNosPage/SobreNosPage';
import { CadastroPage } from './pages/auth/CadastroPage/CadastroPage';
import { HudCadastrosPage } from './pages/auth/HudCadastrosPage/HudCadastrosPage';
import { LoginPage } from './pages/auth/LoginPage/LoginPage';
import { RecuperarSenhaPage } from './pages/auth/RecuperarSenhaPage/RecuperarSenhaPage';
import { LandingPage } from './pages/public/LandingPage/LandingPage';
import { NotFoundPage } from './pages/public/NotFoundPage/NotFoundPage';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/cadastro', element: <HudCadastrosPage /> },
          { path: '/cadastro/:tipo', element: <CadastroPage /> },
        ],
      },
      { path: '/recuperar-senha', element: <RecuperarSenhaPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['empresa', 'ong', 'usuario']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/app/sobre-nos', element: <SobreNosPage /> },
          { path: '/app/perfil', element: <MeuPerfilPage /> },
          {
            element: <ProtectedRoute allowedRoles={['ong', 'usuario']} />,
            children: [
              { path: '/app/catalogo', element: <CatalogoPage /> },
              { path: '/app/pedidos', element: <MeusPedidosPage /> },
              { path: '/app/favoritos', element: <FavoritosPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={['empresa']} />,
            children: [
              { path: '/app/empresa/alimentos', element: <MeusAlimentosEmpresaPage /> },
              { path: '/app/empresa/alimentos/novo', element: <CadastrarAlimentoPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
