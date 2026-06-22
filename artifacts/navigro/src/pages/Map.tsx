import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useListStoreSections, useGetCart } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Navigation, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MapPage() {
  const { data: sections, isLoading } = useListStoreSections();
  const { data: cart } = useGetCart();
  
  const [selectedSection, setSelectedSection] = useState<number | null>(null);

  const cartAisles = useMemo(() => {
    if (!cart?.items) return new Set<string>();
    return new Set(cart.items.map(item => item.aisle));
  }, [cart]);

  // Determine viewBox based on sections
  const viewBox = useMemo(() => {
    if (!sections || sections.length === 0) return "0 0 1000 800";
    let minX = 0, minY = 0, maxX = 1000, maxY = 800;
    sections.forEach(s => {
      maxX = Math.max(maxX, s.x + s.width + 50);
      maxY = Math.max(maxY, s.y + s.height + 50);
    });
    return `0 0 ${maxX} ${maxY}`;
  }, [sections]);

  const activeSection = sections?.find(s => s.id === selectedSection);

  return (
    <div className="p-4 md:p-8 space-y-6 flex flex-col h-full relative">
      <div className="flex justify-between items-center z-10">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <MapPin className="text-cyan-400 w-8 h-8" />
            Store Map
          </h1>
          <p className="text-gray-400 mt-1">Interactive 2D Navigation</p>
        </div>
        <Button className="rounded-full bg-violet-600 hover:bg-violet-500 shadow-[0_0_15px_rgba(124,58,237,0.4)]">
          <Navigation className="w-4 h-4 mr-2" /> Start Route
        </Button>
      </div>

      <div className="flex-1 glass-panel rounded-2xl overflow-hidden relative min-h-[500px]">
        {isLoading ? (
          <Skeleton className="w-full h-full bg-white/5" />
        ) : (
          <svg viewBox={viewBox} className="w-full h-full">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {sections?.map(section => {
              const hasItems = cartAisles.has(section.aisle);
              const isSelected = selectedSection === section.id;
              
              return (
                <g 
                  key={section.id} 
                  onClick={() => setSelectedSection(section.id)}
                  className="cursor-pointer transition-all duration-300"
                >
                  <rect
                    x={section.x}
                    y={section.y}
                    width={section.width}
                    height={section.height}
                    rx="8"
                    fill={hasItems ? "rgba(0, 229, 255, 0.2)" : (section.color ? `${section.color}20` : "rgba(255,255,255,0.05)")}
                    stroke={hasItems ? "rgba(0, 229, 255, 0.8)" : isSelected ? "rgba(124, 58, 237, 0.8)" : "rgba(255,255,255,0.1)"}
                    strokeWidth={isSelected || hasItems ? "3" : "1"}
                    className="transition-all duration-300 hover:fill-white/10"
                  />
                  <text
                    x={section.x + section.width / 2}
                    y={section.y + section.height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={hasItems ? "#00e5ff" : "white"}
                    className="font-bold text-lg select-none pointer-events-none drop-shadow-md"
                  >
                    {section.aisle}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Selected Section Info Panel */}
        {activeSection && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 left-4 right-4 md:right-auto md:w-80 glass-panel bg-[#0a0a0f]/90 p-4 rounded-xl border border-cyan-500/30 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-lg text-white">Aisle {activeSection.aisle}</h3>
                <p className="text-cyan-400 font-medium">{activeSection.name}</p>
              </div>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => setSelectedSection(null)}>
                ×
              </Button>
            </div>
            {activeSection.description && <p className="text-sm text-gray-400 mb-4">{activeSection.description}</p>}
            <div className="flex items-center gap-2 text-sm">
              <Info className="w-4 h-4 text-violet-400" />
              <span className="text-gray-300">{activeSection.productCount} products in this section</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
