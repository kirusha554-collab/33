import { Link } from "react-router-dom";
import { ShoppingBag, Menu, X, User } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 glass-bg" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors"
            data-testid="logo-link"
          >
            <ShoppingBag className="w-8 h-8 text-indigo-500" />
            <span className="font-heading font-bold text-xl tracking-tight">
              МАРКЕТ
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className="text-zinc-400 hover:text-white transition-colors font-medium"
              data-testid="nav-catalog"
            >
              Каталог
            </Link>
            <Link 
              to="/admin/login" 
              className="flex items-center gap-2 px-4 py-2 rounded-md border border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-all"
              data-testid="nav-admin"
            >
              <User className="w-4 h-4" />
              <span>Админ</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-zinc-400 hover:text-white transition-colors"
            data-testid="mobile-menu-btn"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-zinc-800">
            <div className="flex flex-col gap-4">
              <Link 
                to="/" 
                className="text-zinc-400 hover:text-white transition-colors font-medium px-2 py-2"
                onClick={() => setIsMenuOpen(false)}
                data-testid="mobile-nav-catalog"
              >
                Каталог
              </Link>
              <Link 
                to="/admin/login" 
                className="flex items-center gap-2 px-2 py-2 text-zinc-400 hover:text-white transition-colors"
                onClick={() => setIsMenuOpen(false)}
                data-testid="mobile-nav-admin"
              >
                <User className="w-4 h-4" />
                <span>Админ</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
