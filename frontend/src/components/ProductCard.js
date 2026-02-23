import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";

const ProductCard = ({ product }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Link 
      to={`/product/${product.id}`}
      className="product-card group block"
      data-testid={`product-card-${product.id}`}
    >
      <div className="product-image-container">
        <img
          src={product.image_url}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading font-semibold text-white line-clamp-2 group-hover:text-indigo-400 transition-colors">
            {product.title}
          </h3>
        </div>
        
        <span className="badge-category inline-block">
          {product.category}
        </span>
        
        <div className="flex items-center gap-1 text-zinc-500 text-sm">
          <MapPin className="w-3.5 h-3.5" />
          <span>{product.location}</span>
        </div>
        
        <div className="pt-2 border-t border-zinc-800">
          <span className="font-mono text-lg font-bold text-lime-400">
            {formatPrice(product.price)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
