import { useParams, Link } from "wouter";
import { useGetMission } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Target, Clock, DollarSign, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function MissionDetail() {
  const { id } = useParams<{ id: string }>();
  const missionId = parseInt(id || "0", 10);
  
  const { data: mission, isLoading } = useGetMission(missionId, {
    query: { enabled: !!missionId }
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-10 w-32 bg-white/5" />
        <Skeleton className="h-32 w-full bg-white/5" />
        <Skeleton className="h-64 w-full bg-white/5" />
      </div>
    );
  }

  if (!mission) return <div>Mission not found</div>;

  return (
    <div className="p-4 md:p-8 space-y-6">
      <Link href="/missions" className="inline-flex items-center text-violet-400 hover:text-violet-300">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Missions
      </Link>

      <div className="relative glass-panel rounded-3xl p-6 md:p-8 overflow-hidden border-violet-500/30">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Target className="w-64 h-64 text-violet-500" />
        </div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <Badge variant="outline" className="border-violet-500 text-violet-400 bg-violet-950/30">
              {mission.status}
            </Badge>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-4 tracking-tight drop-shadow-[0_0_15px_rgba(124,58,237,0.3)]">
            {mission.name}
          </h1>
          
          {mission.description && (
            <p className="text-gray-300 text-lg mb-8 max-w-2xl">{mission.description}</p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-black/30 rounded-xl p-4 border border-white/5">
              <div className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <Package className="w-4 h-4" /> Items
              </div>
              <div className="text-2xl font-bold text-white">{mission.itemCount}</div>
            </div>
            
            <div className="bg-black/30 rounded-xl p-4 border border-white/5">
              <div className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Budget
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                ${mission.budget?.toFixed(2) || "Unset"}
              </div>
            </div>

            <div className="bg-black/30 rounded-xl p-4 border border-white/5">
              <div className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Estimated
              </div>
              <div className="text-2xl font-bold text-cyan-400">
                ${mission.estimatedTotal.toFixed(2)}
              </div>
            </div>

            <div className="bg-black/30 rounded-xl p-4 border border-white/5">
              <div className="text-gray-400 text-sm mb-1 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Duration
              </div>
              <div className="text-2xl font-bold text-amber-400">
                {mission.estimatedDuration ? `${mission.estimatedDuration}m` : 'Unknown'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-2xl font-bold text-white">Mission Items</h2>
          <Button className="bg-violet-600 hover:bg-violet-500 text-white">
            Start Mission Route
          </Button>
        </div>

        <div className="space-y-3">
          {mission.items?.map((item, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={item.id}
              className="glass-panel p-4 rounded-xl flex items-center justify-between"
            >
              <div>
                <div className="font-bold text-lg text-white">{item.name}</div>
                <div className="text-sm text-gray-400 flex items-center gap-3">
                  <span className="text-cyan-400">Aisle {item.aisle || 'Unknown'}</span>
                  <span>Qty: {item.quantity}</span>
                  {item.price && <span>Est. ${(item.price * item.quantity).toFixed(2)}</span>}
                </div>
              </div>
              <Badge variant="outline" className="border-white/10 bg-white/5">
                Priority {item.priority}
              </Badge>
            </motion.div>
          ))}
          
          {(!mission.items || mission.items.length === 0) && (
            <div className="text-center py-12 text-gray-500 glass-panel rounded-2xl">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No items in this mission yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
