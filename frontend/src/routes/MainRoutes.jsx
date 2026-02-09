import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from '../App';
import Dashboard from '../Dashboard';
import CadastroRifa from '../pages/CadastroRifa';
import EditarRifa from '../pages/EditarRifa';
import ProtectedRoute from './ProtectedRoute';
import Header from '../Header';
import RifaPublica from '../pages/RifaPublica';
import Rifas from '../Rifas';
import GerenciarRifa from '../pages/GerenciarRifa';
import ForgotPassword from '../pages/ForgotPassword';
import VerifyEmail from '../pages/VerifyEmail';
import CadastroUsuario from '../pages/CadastroUsuario';
import PasswordReset from '../pages/PasswordReset';
import SidebarMenu from '../components/SidebarMenu';
import { Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';

function AdminLayout() {
  return (
    <SidebarMenu>
      <Outlet />
    </SidebarMenu>
  );
}


function MainRoutes() {
  return (
    <BrowserRouter>
      <Toaster richColors />
      <Header />
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/cadastro" element={<CadastroUsuario />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<PasswordReset />} />
        <Route path="/rifa/:id" element={<RifaPublica />}/>
          <Route element={<AdminLayout />}>
            <Route path="/form-rifa" 
              element={
                <ProtectedRoute>
                  <CadastroRifa />
                </ProtectedRoute>
              }/>
              <Route path="/edit-rifa" 
              element={
                <ProtectedRoute>
                  <EditarRifa />
                </ProtectedRoute>
              }/>
            <Route path="/gerenciar/:id" 
              element={
                <ProtectedRoute>
                  <GerenciarRifa />
                </ProtectedRoute>
            }/>
            <Route path="/dashboard" 
            element={
                <ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route path="/minhas-rifas" 
            element={
                <ProtectedRoute>
                    <Rifas />
                </ProtectedRoute>
              } 
            />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default MainRoutes;
