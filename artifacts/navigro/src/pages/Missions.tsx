import { useListMissions, useCreateMission } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, ArrowRight, Activity, Baby, Dumbbell, GlassWater, PartyPopper, Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const MISSION_ICONS: Record<string, any> = {
  weekly_grocery: Target,
  party: PartyPopper,
  weight_loss: Activity,
  bodybuilding: Dumbbell,
  festival: GlassWater,
  baby_care: Baby,
  family: Users
};

export default function Missions() {
  const { data: missions, isLoading } = useListMissions();
  const createMission = useCreateMission();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("weekly_grocery");
  const [budget, setBudget] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return;
    
    createMission.mutate({ 
      data: { 
        name, 
        type, 
        budget: budget ? parseFloat(budget) : undefined 
      } 
    }, {
      onSuccess: () => {
        setOpen(false);
        setName("");
        setBudget("");
        setType("weekly_grocery");
        toast({
          title: "Mission created",
          description: "Your AI shopping mission is ready.",
        });
      }
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <Target className="text-violet-400 w-8 h-8" />
            Smart Missions
          </h1>
          <p className="text-gray-400 mt-1">Goal-oriented AI shopping plans</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]">
              <Plus className="w-4 h-4 mr-2" /> New Mission
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#0a0a0f] border-cyan-500/30 text-white sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Create Smart Mission</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Mission Name</label>
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Weekend BBQ"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Mission Type</label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0a0a0f] border-white/10 text-white">
                    <SelectItem value="weekly_grocery">Weekly Grocery</SelectItem>
                    <SelectItem value="party">Party Planning</SelectItem>
                    <SelectItem value="weight_loss">Weight Loss</SelectItem>
                    <SelectItem value="bodybuilding">Bodybuilding</SelectItem>
                    <SelectItem value="festival">Festival Prep</SelectItem>
                    <SelectItem value="baby_care">Baby Care</SelectItem>
                    <SelectItem value="family">Family Stockup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Target Budget (Optional)</label>
                <Input 
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 150"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <Button 
                className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold"
                onClick={handleCreate}
                disabled={!name.trim() || createMission.isPending}
              >
                Launch Mission
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-48 w-full bg-white/5 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {missions?.map((mission, i) => {
            const Icon = MISSION_ICONS[mission.type] || Target;
            
            return (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                key={mission.id}
                className="relative group cursor-pointer"
              >
                <Link href={`/missions/${mission.id}`}>
                  <div className="absolute -inset-0.5 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 rounded-3xl blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
                  <div className="relative glass-panel rounded-2xl p-6 h-full border border-white/10 group-hover:border-cyan-500/50 transition-colors flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-lg">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="outline" className={`
                        ${mission.status === 'active' ? 'border-cyan-500 text-cyan-400 bg-cyan-950/30' : 'border-gray-500 text-gray-400 bg-gray-900/30'}
                      `}>
                        {mission.status}
                      </Badge>
                    </div>
                    
                    <h3 className="font-bold text-2xl text-white mb-2 group-hover:text-cyan-300 transition-colors">{mission.name}</h3>
                    {mission.description && (
                      <p className="text-gray-400 text-sm line-clamp-2 mb-4">{mission.description}</p>
                    )}
                    
                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                      <div className="flex gap-4 text-sm font-medium">
                        <span className="text-emerald-400">Est: ${mission.estimatedTotal.toFixed(2)}</span>
                        <span className="text-violet-400">{mission.itemCount} items</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-cyan-500/20 group-hover:text-cyan-400 transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  );
}
