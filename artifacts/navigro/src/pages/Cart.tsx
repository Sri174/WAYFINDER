import { useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Minus, ShoppingCart, Navigation, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

export default function Cart() {
  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const handleUpdateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) {
      removeItem.mutate({ id });
    } else {
      updateItem.mutate({ id, data: { quantity } });
    }
  };

  const budgetProgress = cart?.budget ? Math.min((cart.totalPrice / cart.budget) * 100, 100) : 0;
  const isOverBudget = cart?.budget ? cart.totalPrice > cart.budget : false;

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-12 w-64 bg-white/5 mb-8" />
        <Skeleton className="h-32 w-full bg-white/5" />
        <Skeleton className="h-32 w-full bg-white/5" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="p-4 md:p-8 flex flex-col items-center justify-center h-[70vh]">
        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
          <ShoppingCart className="w-12 h-12 text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your smart cart is empty</h2>
        <p className="text-gray-400 mb-8 text-center max-w-md">Add items to your cart to optimize your shopping route and track your budget.</p>
        <Button className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-8 shadow-[0_0_15px_rgba(0,229,255,0.4)]">
          Start Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <ShoppingCart className="text-cyan-400 w-8 h-8" />
            Smart Cart
          </h1>
          <p className="text-gray-400 mt-1">{cart.totalItems} items</p>
        </div>
        <Button variant="outline" className="border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={() => clearCart.mutate({})}>
          <Trash2 className="w-4 h-4 mr-2" /> Clear All
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item, i) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={item.id}
              className="glass-panel rounded-2xl p-4 flex gap-4 items-center group hover:border-cyan-500/30 transition-all"
            >
              {item.productImage ? (
                <div className="w-20 h-20 bg-white/5 rounded-xl p-2 flex items-center justify-center">
                  <img src={item.productImage} alt={item.productName} className="object-contain w-full h-full" />
                </div>
              ) : (
                <div className="w-20 h-20 bg-white/5 rounded-xl flex items-center justify-center text-gray-500">
                  <ShoppingCart className="w-8 h-8 opacity-50" />
                </div>
              )}
              
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-bold text-white text-lg">{item.productName}</h3>
                  <div className="font-bold text-lg text-cyan-400">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
                <p className="text-sm text-gray-400 mb-3">Aisle {item.aisle} • ${item.price.toFixed(2)} / ea</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center bg-black/40 rounded-lg p-1 border border-white/5">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-gray-400 hover:text-white"
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      disabled={updateItem.isPending || removeItem.isPending}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="w-10 text-center font-bold">{item.quantity}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-gray-400 hover:text-white"
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={updateItem.isPending}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 border-violet-500/20 shadow-[0_0_20px_rgba(124,58,237,0.1)] sticky top-24">
            <h3 className="text-xl font-bold text-white mb-6">Summary</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>${cart.totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-medium">
                <span>Total Savings</span>
                <span>-${cart.savings.toFixed(2)}</span>
              </div>
              <div className="border-t border-white/10 pt-4 flex justify-between text-xl font-bold text-white">
                <span>Total</span>
                <span className="text-cyan-400">${cart.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            {cart.budget && (
              <div className="mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Budget Progress</span>
                  <span className={isOverBudget ? "text-red-400 font-bold" : "text-gray-300"}>
                    ${cart.totalPrice.toFixed(2)} / ${cart.budget.toFixed(2)}
                  </span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : 'bg-cyan-400'}`}
                    style={{ width: `${budgetProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Button className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold shadow-[0_0_15px_rgba(124,58,237,0.4)] h-12 text-lg rounded-xl">
                <Navigation className="w-5 h-5 mr-2" />
                Start Navigation
              </Button>
              <Button className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)] h-12 text-lg rounded-xl">
                <CreditCard className="w-5 h-5 mr-2" />
                Smart Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
