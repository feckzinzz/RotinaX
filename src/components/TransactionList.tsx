import { useState } from 'react';
import { Transaction, Category, supabase } from '../lib/supabase';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ScrollArea } from '../../components/ui/scroll-area';
import { DynamicIcon } from './DynamicIcon';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Search, Filter, Trash2, Calendar, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onUpdate: () => void;
}

export default function TransactionList({ transactions, categories, onUpdate }: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = transactions.filter((t) => {
    return t.description?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) throw error;
      toast.success('Transação excluída');
      onUpdate();
    } catch (e) {
      toast.error('Erro ao excluir transação');
    }
  };

  const getCategory = (catId: string | null) => {
    return categories.find((c) => c.id === catId);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Buscar transações..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8.5 h-9 w-full rounded-lg bg-muted/30 border-none text-xs truncate"
          />
        </div>
      </div>

      {/* List */}
      <div className="space-y-3 pb-8">
        <AnimatePresence mode="popLayout">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((t) => {
                const category = getCategory(t.category_id);
                return (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border/40 transition-all hover:border-primary/20 hover:shadow-sm group">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div
                            className={`shrink-0 h-10 w-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105`}
                            style={{
                              backgroundColor: category ? `${category.color}15` : (t.type === 'gain' ? '#10b98115' : '#f43f5e15'),
                              color: category ? category.color : (t.type === 'gain' ? '#10b981' : '#f43f5e'),
                            }}
                          >
                            {category ? (
                              <DynamicIcon name={category.icon} size={18} />
                            ) : (
                              <LayoutGrid size={18} />
                            )}
                          </div>
                          <div className="space-y-0.5 min-w-0 flex-1 text-left">
                            <h4 className="font-bold text-xs leading-none truncate">
                              {t.description || (category ? category.name : (t.type === 'gain' ? 'Ganho' : 'Gasto'))}
                            </h4>
                            <div className="flex items-center gap-2">
                               <p className="text-[10px] font-medium text-primary/70 truncate leading-tight">
                                {category ? category.name : (t.type === 'gain' ? 'Ganho' : 'Gasto')}
                              </p>
                              <span className="text-[10px] text-muted-foreground/30">•</span>
                              <div className="flex items-center gap-1 text-[8px] font-bold text-muted-foreground/60 uppercase tracking-tighter">
                                 {format(parseISO(t.date), "dd/MM/yyyy", { locale: ptBR })}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`font-black text-sm tabular-nums whitespace-nowrap ${
                              t.type === 'gain' ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {t.type === 'gain' ? '+' : '-'} {new Intl.NumberFormat('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            }).format(t.amount)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(t.id)}
                            className="h-8 w-8 rounded-full text-muted-foreground/40 hover:text-rose-600 hover:bg-rose-50 transition-all"
                          >
                            <Trash2 size={12} />
                          </Button>
                        </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="p-4 rounded-full bg-muted">
                  <Search size={32} className="text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">Nenhuma transação encontrada</h3>
                  <p className="text-sm text-muted-foreground">
                    Tente ajustar seus filtros ou adicione um novo registro.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
      </div>
    </div>
  );
}
