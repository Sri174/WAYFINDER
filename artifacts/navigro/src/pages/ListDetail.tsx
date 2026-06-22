import { useParams, Link } from "wouter";
import { 
  useGetShoppingList, 
  useAddShoppingListItem, 
  useUpdateShoppingListItem, 
  useDeleteShoppingListItem,
  useListProducts
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Check, Plus, Trash2, Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export default function ListDetail() {
  const { id } = useParams<{ id: string }>();
  const listId = parseInt(id || "0", 10);
  
  const { data: list, isLoading } = useGetShoppingList(listId, {
    query: { enabled: !!listId }
  });
  
  const addItem = useAddShoppingListItem();
  const updateItem = useUpdateShoppingListItem();
  const deleteItem = useDeleteShoppingListItem();

  const [newItemName, setNewItemName] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  // Quick add generic item
  const handleAdd = () => {
    if (!newItemName.trim()) return;
    addItem.mutate({ 
      id: listId, 
      data: { name: newItemName, quantity: 1 } 
    }, {
      onSuccess: () => setNewItemName("")
    });
  };

  const handleToggle = (itemId: number, isChecked: boolean) => {
    updateItem.mutate({ id: listId, itemId, data: { isChecked } });
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <Skeleton className="h-10 w-32 bg-white/5" />
        <Skeleton className="h-12 w-64 bg-white/5" />
        <Skeleton className="h-64 w-full bg-white/5" />
      </div>
    );
  }

  if (!list) return <div>List not found</div>;

  const sortedItems = [...(list.items || [])].sort((a, b) => {
    if (a.isChecked === b.isChecked) return 0;
    return a.isChecked ? 1 : -1;
  });

  return (
    <div className="p-4 md:p-8 space-y-6">
      <Link href="/lists" className="inline-flex items-center text-cyan-400 hover:text-cyan-300">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Lists
      </Link>
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{list.name}</h1>
          <div className="flex items-center gap-4 text-gray-400 text-sm">
            <span>{list.items?.filter(i => i.isChecked).length || 0} / {list.items?.length || 0} items</span>
            <span>Est: ${list.estimatedTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="glass-panel p-2 rounded-2xl flex items-center border-cyan-500/30">
        <Input 
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Add an item quickly..."
          className="border-none bg-transparent focus-visible:ring-0 text-lg"
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <Button 
          onClick={handleAdd}
          disabled={!newItemName.trim() || addItem.isPending}
          className="rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {sortedItems.map(item => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={item.id}
              className={`glass-panel p-4 rounded-xl flex items-center gap-4 transition-all ${
                item.isChecked ? 'opacity-50 grayscale hover:opacity-100 hover:grayscale-0' : ''
              }`}
            >
              <Checkbox 
                checked={item.isChecked}
                onCheckedChange={(c) => handleToggle(item.id, c as boolean)}
                className="w-6 h-6 rounded-full border-cyan-500/50 data-[state=checked]:bg-cyan-500 data-[state=checked]:text-black"
              />
              
              <div className={`flex-1 ${item.isChecked ? 'line-through text-gray-500' : 'text-white'}`}>
                <div className="font-bold text-lg">{item.name}</div>
                {item.aisle && (
                  <div className="text-xs text-cyan-400">Aisle {item.aisle}</div>
                )}
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-gray-400 font-medium">Qty: {item.quantity}</div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => deleteItem.mutate({ id: listId, itemId: item.id })}
                  className="text-red-400/50 hover:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {list.items?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Check className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Your list is empty. Add items above.</p>
          </div>
        )}
      </div>
    </div>
  );
}
