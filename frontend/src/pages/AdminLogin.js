import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShoppingBag, Lock, Mail, User, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, token } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
  });

  // Redirect if already logged in
  if (token) {
    navigate("/admin/dashboard");
    return null;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? "/admin/login" : "/admin/register";
      const body = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Authentication failed");
      }

      login(data.access_token);
      toast.success(isLogin ? "Вхід виконано успішно!" : "Реєстрація успішна!");
      navigate("/admin/dashboard");
    } catch (error) {
      console.error("Auth error:", error);
      toast.error(error.message || "Помилка авторизації");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-zinc-950"
      data-testid="admin-login-page"
    >
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        {/* Logo */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-white">
            <ShoppingBag className="w-10 h-10 text-indigo-500" />
            <span className="font-heading font-bold text-2xl">МАРКЕТ</span>
          </Link>
          <h1 className="mt-6 font-heading text-2xl font-bold text-white">
            {isLogin ? "Вхід в адмін-панель" : "Реєстрація адміна"}
          </h1>
          <p className="mt-2 text-zinc-400">
            {isLogin
              ? "Увійдіть для керування оголошеннями"
              : "Створіть обліковий запис адміністратора"}
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-5"
          data-testid="login-form"
        >
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-sm text-zinc-400 font-medium">Ім'я</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <Input
                  type="text"
                  name="name"
                  placeholder="Ваше ім'я"
                  value={formData.name}
                  onChange={handleChange}
                  required={!isLogin}
                  className="pl-10 bg-zinc-900 border-zinc-800"
                  data-testid="name-input"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm text-zinc-400 font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <Input
                type="email"
                name="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="pl-10 bg-zinc-900 border-zinc-800"
                data-testid="email-input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-zinc-400 font-medium">Пароль</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <Input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                className="pl-10 bg-zinc-900 border-zinc-800"
                data-testid="password-input"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white"
            data-testid="submit-btn"
          >
            {loading ? (
              <span className="animate-pulse">Завантаження...</span>
            ) : (
              <>
                {isLogin ? "Увійти" : "Зареєструватися"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </form>

        <div className="text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-zinc-400 hover:text-white transition-colors"
            data-testid="toggle-auth-btn"
          >
            {isLogin ? (
              <>
                Немає облікового запису?{" "}
                <span className="text-indigo-400">Зареєструйтесь</span>
              </>
            ) : (
              <>
                Вже є обліковий запис?{" "}
                <span className="text-indigo-400">Увійдіть</span>
              </>
            )}
          </button>
        </div>

        {/* Back to site */}
        <div className="text-center">
          <Link
            to="/"
            className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            ← Повернутися на сайт
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
