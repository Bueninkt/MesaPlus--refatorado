import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { WebGLBackground } from './components/ui';
import { AuthProvider } from './contexts/AuthContext';
import { router } from './router';

function App() {
  return (
    <AuthProvider>
      <WebGLBackground />
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        toastOptions={{
          classNames: {
            toast: 'mesaplus-toast',
            title: 'mesaplus-toast-title',
            description: 'mesaplus-toast-description',
            success: 'mesaplus-toast-success',
            error: 'mesaplus-toast-error',
            warning: 'mesaplus-toast-warning',
            info: 'mesaplus-toast-info',
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
