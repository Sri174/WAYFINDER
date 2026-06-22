import { motion } from "framer-motion";
import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { useAddCartItem } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Plus, ShoppingCart, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toast } = useToast();
  const addCart = useAddCartItem();

  const handleAddToCart = () => {
    addCart.mutate({ data: { productId: product.id, quantity: 1 } }, {
      onSuccess: () => {
        toast({
          title: "Added to cart",
          description: `${product.name} added to your smart cart.`,
        });
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-panel rounded-2xl overflow-hidden group hover:border-cyan-500/50 transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative aspect-square overflow-hidden bg-white/5 p-4 flex items-center justify-center">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="object-contain w-full h-full group-hover:scale-110 transition-transform duration-500 drop-shadow-xl"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center">
            <ShoppingCart className="text-cyan-500/50 w-8 h-8" />
          </div>
        )}
        
        {product.isOnOffer && (
          <Badge className="absolute top-3 left-3 bg-violet-600 hover:bg-violet-500 border-none shadow-[0_0_10px_rgba(124,58,237,0.5)]">
            <Tag className="w-3 h-3 mr-1" />
            {product.offerLabel || "Offer"}
          </Badge>
        )}
        {product.isTrending && (
          <Badge variant="secondary" className="absolute top-3 right-3 bg-cyan-500/20 text-cyan-300 border-cyan-500/30 backdrop-blur-md">
            Trending
          </Badge>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <div className="text-xs text-cyan-400/70 mb-1 uppercase tracking-wider font-semibold">
          {product.categoryName} • Aisle {product.aisle}
        </div>
        <h3 className="font-bold text-lg mb-2 line-clamp-2 text-white">{product.name}</h3>
        
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <div className="text-2xl font-bold text-white">${product.price.toFixed(2)}</div>
            {product.originalPrice && (
              <div className="text-xs text-gray-500 line-through">${product.originalPrice.toFixed(2)}</div>
            )}
          </div>
          
          <Button 
            onClick={handleAddToCart}
            size="icon"
            className="rounded-full bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,229,255,0.4)]"
            disabled={!product.inStock || addCart.isPending}
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
