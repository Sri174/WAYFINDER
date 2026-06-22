import { useGetStoreSummary, useGetPopularAisles } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Users, Box, Tag, Layers } from "lucide-react";
import { motion } from "framer-motion";

export default function Insights() {
  const { data: summary, isLoading: loadingSummary } = useGetStoreSummary();
  const { data: aisles, isLoading: loadingAisles } = useGetPopularAisles();

  const maxVisits = aisles ? Math.max(...aisles.map(a => a.visitCount)) : 1;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="text-emerald-400 w-8 h-8" />
            Store Insights
          </h1>
          <p className="text-gray-400 mt-1">Real-time data and analytics</p>
        </div>
      </div>

      {loadingSummary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 bg-white/5 rounded-2xl" />)}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} title="Active Shoppers" value={summary.activeShoppers} color="text-cyan-400" />
          <StatCard icon={Box} title="Total Products" value={summary.totalProducts} color="text-violet-400" />
          <StatCard icon={Tag} title="Products on Offer" value={summary.productsOnOffer} color="text-emerald-400" />
          <StatCard icon={Layers} title="Total Categories" value={summary.totalCategories} color="text-amber-400" />
        </div>
      ) : null}

      <div className="glass-panel rounded-3xl p-6 md:p-8">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          Popular Aisles
        </h2>
        
        {loadingAisles ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-5">
            {aisles?.map((aisle, i) => {
              const width = Math.max((aisle.visitCount / maxVisits) * 100, 5);
              return (
                <div key={aisle.aisle} className="relative">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-bold text-white">Aisle {aisle.aisle} - {aisle.aisleName}</span>
                    <span className="text-cyan-400">{aisle.visitCount} visits</span>
                  </div>
                  <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(0,229,255,0.5)]"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-right">Avg Dwell: {Math.round(aisle.avgDwellSeconds / 60)} mins</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, color }: any) {
  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between hover:border-cyan-500/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-400">{title}</h3>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className={`text-3xl font-bold ${color} drop-shadow-md`}>{value}</div>
    </div>
  );
}
