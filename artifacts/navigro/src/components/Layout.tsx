import { Link, useLocation } from "wouter";
import { Home, Search, Map, ShoppingCart, Bot, BarChart3, ListTodo, Target } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";

export function BottomNav() {
  const [location] = useLocation();
  const { data: cart } = useGetCart();
  
  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/search", icon: Search, label: "Search" },
    { href: "/map", icon: Map, label: "Map" },
    { 
      href: "/cart", 
      icon: ShoppingCart, 
      label: "Cart",
      badge: cart?.totalItems ? cart.totalItems : undefined 
    },
    { href: "/assistant", icon: Bot, label: "Copilot" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-50 pointer-events-none">
      <div className="glass-panel rounded-full p-2 flex justify-between items-center max-w-md mx-auto pointer-events-auto backdrop-blur-xl bg-[#0a0a0f]/80 border-cyan-500/20">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href} className="relative group p-2 rounded-full transition-all">
              <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ${
                isActive 
                  ? "bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.2)]" 
                  : "text-gray-400 hover:text-cyan-300 hover:bg-white/5"
              }`}>
                <Icon className={`w-5 h-5 transition-transform ${isActive ? "scale-110" : ""}`} />
                <span className="text-[10px] mt-1 font-medium opacity-0 group-hover:opacity-100 absolute -bottom-4 transition-opacity">
                  {item.label}
                </span>
                
                {item.badge && (
                  <span className="absolute top-0 right-0 bg-violet-600 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-[0_0_8px_rgba(124,58,237,0.8)]">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function TopNav() {
  const [location] = useLocation();
  
  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-x-0 border-t-0 rounded-none bg-[#0a0a0f]/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.5)]">
            <Map className="w-5 h-5 text-black" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white drop-shadow-[0_0_8px_rgba(0,229,255,0.3)]">
            NAVIGRO
          </span>
        </Link>
        
        <div className="flex items-center gap-3">
          <Link href="/lists" className={`p-2 rounded-full transition-colors ${location === '/lists' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <ListTodo className="w-5 h-5" />
          </Link>
          <Link href="/missions" className={`p-2 rounded-full transition-colors ${location === '/missions' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <Target className="w-5 h-5" />
          </Link>
          <Link href="/insights" className={`p-2 rounded-full transition-colors ${location === '/insights' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            <BarChart3 className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
