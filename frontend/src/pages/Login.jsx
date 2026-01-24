import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Shield, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Sesión iniciada correctamente');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#09090B]">
        <div className="w-full max-w-md space-y-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white font-[Manrope]">AIGovOS</h1>
              <p className="text-sm text-zinc-500">Sistema de Gobernanza de IA</p>
            </div>
          </div>

          <Card className="bg-zinc-900/50 border-zinc-800" data-testid="login-card">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-white font-[Manrope]">Iniciar sesión</CardTitle>
              <CardDescription className="text-zinc-400">
                Ingresa tus credenciales para acceder al sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-300">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="form-input"
                    data-testid="email-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-zinc-300">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="form-input"
                    data-testid="password-input"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition-transform"
                  disabled={loading}
                  data-testid="login-submit-btn"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <ArrowRight className="w-4 h-4 mr-2" />
                  )}
                  Iniciar sesión
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-zinc-500">
                  ¿No tienes cuenta?{' '}
                  <Link to="/register" className="text-blue-500 hover:text-blue-400" data-testid="register-link">
                    Regístrate aquí
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="text-center text-xs text-zinc-600">
            <p>Cumplimiento con AI Act (UE) 2024/1689</p>
            <p>ISO/IEC 42001 · NIST AI RMF</p>
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block lg:w-1/2 login-bg relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12">
          <blockquote className="text-xl text-white font-[Manrope] font-medium">
            "La gobernanza de la IA no es un obstáculo, es una ventaja competitiva."
          </blockquote>
          <p className="mt-4 text-zinc-400">— Sistema operativo de gobernanza de IA</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
