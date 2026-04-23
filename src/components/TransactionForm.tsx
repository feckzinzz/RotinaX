import { useState, useEffect, FormEvent } from 'react';
import { supabase, Category, TransactionType } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../components/ui/dialog';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';
import { ptBR } from 'date-fns/locale';
import { format } from 'date-fns';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { DynamicIcon } from './DynamicIcon';
import { Search } from 'lucide-react';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  categories: Category[];
  onUpdate: () => void;
}

export default function TransactionForm({ isOpen, onClose, user, categories, onUpdate }: TransactionFormProps) {
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [categorySearch, setCategorySearch] = useState('');

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!amount || (type === 'expense' && !categoryId)) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('transactions').insert({
        user_id: user.id,
        amount: parseFloat(amount),
        type,
        category_id: type === 'expense' ? categoryId : null,
        description: description || (type === 'gain' ? 'Ganho' : categories.find(c => c.id === categoryId)?.name || 'Gasto'),
        date: date,
      });

      if (error) throw error;

      toast.success('Transação registrada com sucesso!');
      onUpdate();
      onClose();
      // Reset form
      setAmount('');
      setDescription('');
      setCategoryId('');
    } catch (error: any) {
      toast.error('Erro ao registrar transação');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md w-[95vw] rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Nova Transação</DialogTitle>
          <DialogDescription className="text-xs">
            Adicione um novo registro financeiro ao seu histórico.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <Tabs
            value={type}
            onValueChange={(v) => setType(v as TransactionType)}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 p-1 bg-muted rounded-lg h-10">
              <TabsTrigger
                value="expense"
                className="rounded-md text-xs data-[state=active]:bg-rose-500 data-[state=active]:text-white font-medium"
              >
                Gasto
              </TabsTrigger>
              <TabsTrigger
                value="gain"
                className="rounded-md text-xs data-[state=active]:bg-emerald-500 data-[state=active]:text-white font-medium"
              >
                Ganho
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="amount" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Valor da Transação</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-lg">R$</span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-11 h-12 text-xl font-bold rounded-xl border-none ring-1 ring-black/10 focus-visible:ring-primary shadow-sm w-full truncate"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Descrição / Nome</Label>
              <Input
                id="description"
                type="text"
                placeholder="Ex: Almoço, Uber, Salário..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-10 w-full rounded-lg border-none ring-1 ring-black/10 focus-visible:ring-primary text-sm"
              />
            </div>

            {type === 'expense' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Categoria</Label>
                  {categoryId && (
                    <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                      {categories.find(c => c.id === categoryId)?.name}
                    </span>
                  )}
                </div>
                
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Pesquisar categoria..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="pl-8.5 h-8 rounded-xl text-xs bg-muted/30 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/20"
                  />
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar pb-2">
                  {filteredCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all duration-300 border-2 ${
                        categoryId === cat.id 
                          ? 'bg-primary/5 border-primary shadow-sm scale-105' 
                          : 'bg-muted/5 border-transparent hover:bg-muted/30'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform ${
                          categoryId === cat.id ? 'scale-110' : ''
                        }`}
                        style={{ 
                          backgroundColor: cat.color,
                          color: '#FFFFFF'
                        }}
                      >
                        <DynamicIcon name={cat.icon} size={20} />
                      </div>
                      <span className={`text-[9px] font-bold truncate w-full text-center ${
                        categoryId === cat.id ? 'text-primary' : 'text-muted-foreground'
                      }`}>
                        {cat.name}
                      </span>
                    </button>
                  ))}
                  
                  {filteredCategories.length === 0 && (
                    <div className="col-span-full py-8 text-center text-xs text-muted-foreground font-medium">
                      Nenhuma categoria encontrada
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="date" className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Data</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-lg border-none ring-1 ring-black/10 focus-visible:ring-primary text-sm"
                required
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              className="w-full h-10 text-sm font-bold rounded-lg"
              disabled={loading}
            >
              {loading ? 'Salvando...' : 'Salvar Transação'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
