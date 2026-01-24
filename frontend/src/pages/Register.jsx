import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Shield, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'business',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(formData);
      toast.success('Cuenta creada correctamente');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear la cuenta');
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

          <Card className="bg-zinc-900/50 border-zinc-800" data-testid="register-card">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-white font-[Manrope]">Crear cuenta</CardTitle>
              <CardDescription className="text-zinc-400">
                Regístrate para empezar a gestionar la gobernanza de IA
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-zinc-300">Nombre completo</Label>
                  <Input
                    id="full_name"
                    name="full_name"
                    type="text"
                    placeholder="Juan García"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="form-input"
                    data-testid="fullname-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-zinc-300">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tu@empresa.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="form-input"
                    data-testid="email-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-zinc-300">Contraseña</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    className="form-input"
                    data-testid="password-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role" className="text-zinc-300">Rol</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger className="form-input" data-testid="role-select">
                      <SelectValue placeholder="Selecciona tu rol" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="business">Negocio</SelectItem>
                      <SelectItem value="compliance">Compliance</SelectItem>
                      <SelectItem value="legal">Legal</SelectItem>
                      <SelectItem value="admin">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white active:scale-95 transition-transform"
                  disabled={loading}
                  data-testid="register-submit-btn"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <ArrowRight className="w-4 h-4 mr-2" />
                  )}
                  Crear cuenta
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-zinc-500">
                  ¿Ya tienes cuenta?{' '}
                  <Link to="/login" className="text-blue-500 hover:text-blue-400" data-testid="login-link">
                    Inicia sesión
                  </Link>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block lg:w-1/2 login-bg relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/80 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12">
          <blockquote className="text-xl text-white font-[Manrope] font-medium">
            "Construye confianza a través de la transparencia y el cumplimiento."
          </blockquote>
          <p className="mt-4 text-zinc-400">— Principios de gobernanza de IA</p>
        </div>
      </div>
    </div>
  );
};

export default Register;
