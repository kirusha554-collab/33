import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  ShoppingBag,
  Package,
  X,
  Save,
  Image,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CATEGORIES = ["Электроника", "Одежда", "Мебель"];

const emptyForm = {
  title: "",
  description: "",
  price: "",
  category: "",
  location: "",
  image_url: "",
  contact_phone: "",
  contact_email: "",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { token, admin, loading: authLoading, logout } = useAuth();
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !token) {
      navigate("/admin/login");
    }
  }, [authLoading, token, navigate]);

  useEffect(() => {
    if (token) {
      fetchAds();
    }
  }, [token]);

  const fetchAds = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/ads`);
      const data = await response.json();
      setAds(data || []);
    } catch (error) {
      console.error("Failed to fetch ads:", error);
      toast.error("Не удалось загрузить объявления");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (ad = null) => {
    if (ad) {
      setSelectedAd(ad);
      setFormData({
        title: ad.title,
        description: ad.description,
        price: ad.price.toString(),
        category: ad.category,
        location: ad.location,
        image_url: ad.image_url,
        contact_phone: ad.contact_phone || "",
        contact_email: ad.contact_email || "",
      });
    } else {
      setSelectedAd(null);
      setFormData(emptyForm);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAd(null);
    setFormData(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (value) => {
    setFormData((prev) => ({ ...prev, category: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = selectedAd
        ? `${API_URL}/admin/ads/${selectedAd.id}`
        : `${API_URL}/admin/ads`;
      const method = selectedAd ? "PUT" : "POST";

      const body = {
        ...formData,
        price: parseFloat(formData.price),
      };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to save ad");
      }

      toast.success(
        selectedAd ? "Объявление обновлено!" : "Объявление создано!"
      );
      handleCloseModal();
      fetchAds();
    } catch (error) {
      console.error("Failed to save ad:", error);
      toast.error(error.message || "Ошибка сохранения");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (ad) => {
    setSelectedAd(ad);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedAd) return;

    try {
      const response = await fetch(`${API_URL}/admin/ads/${selectedAd.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete ad");
      }

      toast.success("Объявление удалено!");
      setIsDeleteDialogOpen(false);
      setSelectedAd(null);
      fetchAds();
    } catch (error) {
      console.error("Failed to delete ad:", error);
      toast.error("Ошибка удаления");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("ru-RU", {
      style: "currency",
      currency: "RUB",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="animate-pulse text-zinc-400">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950" data-testid="admin-dashboard">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2 text-white">
                <ShoppingBag className="w-8 h-8 text-indigo-500" />
                <span className="font-heading font-bold text-xl">МАРКЕТ</span>
              </Link>
              <span className="hidden sm:block text-zinc-500">|</span>
              <span className="hidden sm:block text-zinc-400">Админ-панель</span>
            </div>

            <div className="flex items-center gap-4">
              {admin && (
                <span className="hidden sm:block text-zinc-400 text-sm">
                  {admin.name}
                </span>
              )}
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">
              Управление объявлениями
            </h1>
            <p className="text-zinc-400 mt-1">
              Всего: {ads.length} объявлений
            </p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            className="bg-indigo-500 hover:bg-indigo-600 text-white"
            data-testid="add-ad-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            Добавить объявление
          </Button>
        </div>

        {/* Ads Table */}
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-pulse text-zinc-400">Загрузка...</div>
          </div>
        ) : ads.length > 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="ads-table">
                <thead>
                  <tr className="border-b border-zinc-800 bg-zinc-900/50">
                    <th className="text-left p-4 text-zinc-400 font-medium text-sm">
                      Изображение
                    </th>
                    <th className="text-left p-4 text-zinc-400 font-medium text-sm">
                      Название
                    </th>
                    <th className="text-left p-4 text-zinc-400 font-medium text-sm hidden md:table-cell">
                      Категория
                    </th>
                    <th className="text-left p-4 text-zinc-400 font-medium text-sm hidden lg:table-cell">
                      Локация
                    </th>
                    <th className="text-left p-4 text-zinc-400 font-medium text-sm">
                      Цена
                    </th>
                    <th className="text-right p-4 text-zinc-400 font-medium text-sm">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ads.map((ad) => (
                    <tr
                      key={ad.id}
                      className="border-b border-zinc-800 hover:bg-zinc-800/30 transition-colors"
                      data-testid={`ad-row-${ad.id}`}
                    >
                      <td className="p-4">
                        <div className="w-16 h-16 rounded bg-zinc-800 overflow-hidden">
                          <img
                            src={ad.image_url}
                            alt={ad.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-white font-medium line-clamp-1">
                          {ad.title}
                        </span>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="badge-category">{ad.category}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell text-zinc-400">
                        {ad.location}
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-lime-400 font-medium">
                          {formatPrice(ad.price)}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            onClick={() => handleOpenModal(ad)}
                            variant="ghost"
                            size="sm"
                            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                            data-testid={`edit-ad-${ad.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => handleDeleteClick(ad)}
                            variant="ghost"
                            size="sm"
                            className="text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                            data-testid={`delete-ad-${ad.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div
            className="text-center py-16 bg-zinc-900/30 border border-zinc-800 rounded-lg"
            data-testid="empty-ads"
          >
            <Package className="w-16 h-16 mx-auto text-zinc-700 mb-4" />
            <h3 className="font-heading text-xl font-semibold text-zinc-400 mb-2">
              Нет объявлений
            </h3>
            <p className="text-zinc-500 mb-6">
              Создайте первое объявление, чтобы начать
            </p>
            <Button
              onClick={() => handleOpenModal()}
              className="bg-indigo-500 hover:bg-indigo-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Создать объявление
            </Button>
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen} modal={true}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto z-[60]">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-white">
              {selectedAd ? "Редактировать объявление" : "Новое объявление"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Название *
                </label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Название товара"
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-title"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Цена (₽) *
                </label>
                <Input
                  name="price"
                  type="number"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  placeholder="0"
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-price"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Категория *
                </label>
                <Select
                  value={formData.category}
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger
                    className="bg-zinc-800 border-zinc-700"
                    data-testid="form-category"
                  >
                    <SelectValue placeholder="Выберите категорию" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700 z-[100]" portal={false}>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} data-testid={`category-${cat}`}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Город/Локация *
                </label>
                <Input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  placeholder="Москва"
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-location"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-zinc-400 font-medium">
                URL изображения *
              </label>
              <div className="flex gap-2">
                <Input
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  required
                  placeholder="https://..."
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-image-url"
                />
                {formData.image_url && (
                  <div className="w-12 h-10 rounded bg-zinc-800 overflow-hidden flex-shrink-0">
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          "https://via.placeholder.com/100?text=Error";
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-zinc-400 font-medium">
                Описание *
              </label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Опишите товар..."
                rows={4}
                className="bg-zinc-800 border-zinc-700 resize-none"
                data-testid="form-description"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Телефон
                </label>
                <Input
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  placeholder="+7 (999) 123-45-67"
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-phone"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-zinc-400 font-medium">
                  Email
                </label>
                <Input
                  name="contact_email"
                  type="email"
                  value={formData.contact_email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  className="bg-zinc-800 border-zinc-700"
                  data-testid="form-email"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                className="border-zinc-700 text-zinc-400"
              >
                <X className="w-4 h-4 mr-2" />
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-indigo-500 hover:bg-indigo-600"
                data-testid="form-submit"
              >
                {submitting ? (
                  <span className="animate-pulse">Сохранение...</span>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {selectedAd ? "Сохранить" : "Создать"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="bg-zinc-900 border-zinc-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Удалить объявление?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Вы уверены, что хотите удалить "{selectedAd?.title}"? Это действие
              нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white">
              Отмена
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600 text-white"
              data-testid="confirm-delete-btn"
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDashboard;
