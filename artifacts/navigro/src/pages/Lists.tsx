import { useListShoppingLists, useCreateShoppingList, useGetShoppingList, useDeleteShoppingList } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ListTodo, Plus, ChevronRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";

export default function Lists() {
  const { data: lists, isLoading } = useListShoppingLists();
  const createList = useCreateShoppingList();
  const deleteList = useDeleteShoppingList();
  
  const [newList, setNewList] = useState("");

  const handleCreate = () => {
    if (!newList.trim()) return;
    createList.mutate({ data: { name: newList } }, {
      onSuccess: () => setNewList("")
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            <ListTodo className="text-cyan-400 w-8 h-8" />
            Shopping Lists
          </h1>
          <p className="text-gray-400 mt-1">Organize your trips efficiently</p>
        </div>
      </div>

      <div className="glass-panel p-2 rounded-2xl flex items-center mb-8 border-violet-500/30">
        <Input 
          value={newList}
          onChange={(e) => setNewList(e.target.value)}
          placeholder="New list name (e.g., Weekend BBQ)"
          className="border-none bg-transparent focus-visible:ring-0 text-lg"
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Button 
          onClick={handleCreate}
          disabled={!newList.trim() || createList.isPending}
          className="rounded-xl bg-violet-600 hover:bg-violet-500 text-white"
        >
          <Plus className="w-5 h-5 mr-2" /> Create
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full bg-white/5 rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {lists?.map((list, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={list.id}
            >
              <Link href={`/lists/${list.id}`}>
                <div className="glass-panel rounded-2xl p-5 flex items-center justify-between group hover:border-cyan-500/40 hover:bg-white/10 transition-all cursor-pointer">
                  <div>
                    <h3 className="font-bold text-xl text-white mb-1 group-hover:text-cyan-400 transition-colors">{list.name}</h3>
                    <div className="text-sm text-gray-400 flex items-center gap-4">
                      <span>{list.checkedCount} / {list.itemCount} items</span>
                      <span>Est: ${list.estimatedTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-400/50 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity z-10 relative"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteList.mutate({ id: list.id }); }}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-cyan-500/20 group-hover:text-cyan-400 transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
          
          {lists?.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <ListTodo className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No lists yet. Create one above.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
