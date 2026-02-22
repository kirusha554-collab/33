import { ShoppingBag } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-zinc-400">
            <ShoppingBag className="w-5 h-5 text-indigo-500" />
            <span className="font-heading font-bold">МАРКЕТ</span>
          </div>
          <p className="text-zinc-500 text-sm">
            {new Date().getFullYear()} Все права защищены
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
