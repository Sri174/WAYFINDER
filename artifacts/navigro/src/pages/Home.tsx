import { motion } from "framer-motion";
import { Link } from "wouter";
import { Search as SearchIcon, ArrowRight, Zap, Target, Star, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  useGetFeaturedProducts, 
  useGetTrendingProducts, 
  useGetStoreSummary,
  useListMissions
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedProducts();
  const { data: trending, isLoading: isLoadingTrending } = useGetTrendingProducts();
  const { data: summary } = useGetStoreSummary();
  const { data: missions } = useListMissions();

  return (
    <div className="p-4 md:p-8 space-y-10">
      <header className="space-y-6 pt-4">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Good afternoon, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-violet-500 drop-shadow-[0_0_10px_rgba(0,229,255,0.3)]">Shopper</span>
            </h1>
            <p className="text-gray-400 mt-1">
              Store is <span className="text-emerald-400 font-medium">Quiet</span> right now. {summary?.activeShoppers || 0} active shoppers.
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-violet-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
          <Link href="/search" className="relative flex items-center glass-panel rounded-2xl p-2 cursor-text">
            <div className="pl-3 text-cyan-400"><SearchIcon className="w-6 h-6" /></div>
            <Input 
              placeholder="Search products, aisles, categories..." 
              className="border-none bg-transparent text-lg focus-visible:ring-0 placeholder:text-gray-500 shadow-none h-12"
              readOnly
            />
            <div className="pr-3 text-gray-500 text-sm font-mono bg-white/5 px-2 py-1 rounded">⌘K</div>
          </Link>
        </motion.div>
      </header>

      <section>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-400" />
            Quick Launch Missions
          </h2>
          <Link href="/missions" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {missions?.slice(0, 4).map((mission, i) => (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href="/missions">
                <div className="glass-panel p-4 rounded-xl hover:border-cyan-500/50 hover:bg-cyan-950/20 transition-all group h-full">
                  <div className="w-10 h-10 rounded-full bg-cyan-950 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Target className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="font-bold text-white mb-1 capitalize">{mission.type.replace('_', ' ')}</h3>
                  <p className="text-xs text-gray-400">{mission.itemCount} items • est. ${mission.estimatedTotal}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Star className="w-5 h-5 text-violet-400" />
            Featured For You
          </h2>
        </div>
        
        {isLoadingFeatured ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 rounded-2xl bg-white/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Trending Now
          </h2>
        </div>
        
        {isLoadingTrending ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 rounded-2xl bg-white/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trending?.slice(0, 4).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
