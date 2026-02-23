import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Phone, Mail, Calendar, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ProductPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/ads/${id}`);
      if (!response.ok) {
        throw new Error("Product not found");
      }
      const data = await response.json();
      setProduct(data);
    } catch (error) {
      console.error("Failed to fetch product:", error);
      toast.error("Не вдалося завантажити товар");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-8 w-32 mb-8 bg-zinc-800" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-lg bg-zinc-800" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4 bg-zinc-800" />
            <Skeleton className="h-6 w-1/4 bg-zinc-800" />
            <Skeleton className="h-12 w-1/3 bg-zinc-800" />
            <Skeleton className="h-32 w-full bg-zinc-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="font-heading text-2xl font-bold text-white mb-4">
          Товар не знайдено
        </h2>
        <p className="text-zinc-400 mb-8">
          Можливо, його було видалено або посилання невірне
        </p>
        <Link to="/">
          <Button className="bg-indigo-500 hover:bg-indigo-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Повернутися до каталогу
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="product-page">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8"
          data-testid="back-link"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Назад до каталогу</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <div className="aspect-square rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 animate-fade-in">
            <img
              src={product.image_url}
              alt={product.title}
              className="w-full h-full object-cover"
              data-testid="product-image"
            />
          </div>

          {/* Details */}
          <div className="space-y-6 animate-slide-up">
            {/* Category Badge */}
            <span className="badge-category inline-flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {product.category}
            </span>

            {/* Title */}
            <h1
              className="font-heading text-3xl sm:text-4xl font-bold text-white"
              data-testid="product-title"
            >
              {product.title}
            </h1>

            {/* Location & Date */}
            <div className="flex flex-wrap gap-4 text-zinc-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-500" />
                <span data-testid="product-location">{product.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-500" />
                <span>{formatDate(product.created_at)}</span>
              </div>
            </div>

            {/* Price */}
            <div className="py-4 border-y border-zinc-800">
              <span
                className="font-mono text-4xl font-bold text-lime-400"
                data-testid="product-price"
              >
                {formatPrice(product.price)}
              </span>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h2 className="font-heading text-lg font-semibold text-white">
                Опис
              </h2>
              <p
                className="text-zinc-400 leading-relaxed whitespace-pre-wrap"
                data-testid="product-description"
              >
                {product.description}
              </p>
            </div>

            {/* Contact Info */}
            {(product.contact_phone || product.contact_email) && (
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <h2 className="font-heading text-lg font-semibold text-white">
                  Контакти
                </h2>
                {product.contact_phone && (
                  <div className="flex items-center gap-3 text-zinc-400">
                    <Phone className="w-5 h-5 text-indigo-500" />
                    <a
                      href={`tel:${product.contact_phone}`}
                      className="hover:text-white transition-colors"
                      data-testid="product-phone"
                    >
                      {product.contact_phone}
                    </a>
                  </div>
                )}
                {product.contact_email && (
                  <div className="flex items-center gap-3 text-zinc-400">
                    <Mail className="w-5 h-5 text-indigo-500" />
                    <a
                      href={`mailto:${product.contact_email}`}
                      className="hover:text-white transition-colors"
                      data-testid="product-email"
                    >
                      {product.contact_email}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
