import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/use-auth";
import AppLayout from "@/components/AppLayout";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import RequestVehicle from "@/pages/RequestVehicle";
import MyRequests from "@/pages/MyRequests";
import ApprovalPanel from "@/pages/ApprovalPanel";
import FleetManagement from "@/pages/FleetManagement";
import Reports from "@/pages/Reports";
import UserManagement from "@/pages/UserManagement";
import ChangePassword from "@/pages/ChangePassword";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Página inicial de cada perfil: admin vê o Dashboard; solicitante vai direto solicitar.
const homeFor = (role?: string) => (role === "admin" ? "/dashboard" : "/solicitar");

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" replace />;
  // Enquanto houver exigência de troca de senha, bloqueia o restante do sistema.
  if (user?.mustChangePassword) return <Navigate to="/trocar-senha" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return <AppLayout>{children}</AppLayout>;
}

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to={homeFor(user?.role)} replace /> : <Login />} />
      <Route path="/cadastro" element={isAuthenticated ? <Navigate to={homeFor(user?.role)} replace /> : <Register />} />
      <Route path="/dashboard" element={<ProtectedRoute roles={["admin"]}><Dashboard /></ProtectedRoute>} />
      <Route path="/solicitar" element={<ProtectedRoute roles={["solicitante"]}><RequestVehicle /></ProtectedRoute>} />
      <Route path="/minhas-solicitacoes" element={<ProtectedRoute roles={["solicitante"]}><MyRequests /></ProtectedRoute>} />
      <Route path="/aprovacao" element={<ProtectedRoute roles={["admin"]}><ApprovalPanel /></ProtectedRoute>} />
      <Route path="/frota" element={<ProtectedRoute roles={["admin"]}><FleetManagement /></ProtectedRoute>} />
      <Route path="/relatorios" element={<ProtectedRoute roles={["admin"]}><Reports /></ProtectedRoute>} />
      <Route path="/usuarios" element={<ProtectedRoute roles={["admin"]}><UserManagement /></ProtectedRoute>} />
      <Route
        path="/trocar-senha"
        element={
          !isAuthenticated ? (
            <Navigate to="/" replace />
          ) : user?.mustChangePassword ? (
            <AppLayout><ChangePassword /></AppLayout>
          ) : (
            <Navigate to={homeFor(user?.role)} replace />
          )
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HashRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

