import { useState, FormEvent } from 'react';
import { supabase, Category } from '../lib/supabase';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { DynamicIcon } from './DynamicIcon';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';
import { Plus, Trash2, Edit2, Search, Palette, X, LayoutGrid, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../components/ui/dialog';
import * as LucideIcons from 'lucide-react';
import { ScrollArea } from '../../components/ui/scroll-area';
import { motion, AnimatePresence } from 'motion/react';

interface CategoryManagerProps {
  user: User;
  categories: Category[];
  onUpdate: () => void;
}

const ICON_OPTIONS = [
  'Uber', '99', 'iFood', 'Nubank', 'Netflix', 'Spotify', 'Amazon', 'Mercado Livre', 'Disney+',
  'ShoppingCart', 'Car', 'Utensils', 'Bike', 'Box', 'Package', 'ShoppingBag',
  'Coffee', 'Globe', 'Tv', 'Play', 'Music', 'Palmtree', 'Zap', 'HeartPulse',
  'BookOpen', 'FileText', 'Gamepad', 'Gift', 'Home', 'Smartphone', 'Plane',
  'Ticket', 'Camera', 'Heart', 'Star', 'Smile', 'Sun', 'Moon', 'Cloud', 'MoreHorizontal'
];

const COLOR_OPTIONS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981',
  '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
  '#d946ef', '#ec4899', '#f43f5e', '#64748b', '#475569', '#1e293b'
];

export default function CategoryManager({ user, categories, onUpdate }: CategoryManagerProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('LayoutGrid');
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error('O nome é obrigatório');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('categories').insert({
        user_id: user.id,
        name,
        icon: selectedIcon,
        color: selectedColor,
      });

      if (error) throw error;

      toast.success('Categoria criada com sucesso!');
      onUpdate();
      setIsFormOpen(false);
      setName('');
      setSelectedIcon('LayoutGrid');
      setSelectedColor('#3b82f6');
    } catch (e) {
      toast.error('Erro ao criar categoria');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      toast.success('Categoria excluída');
      onUpdate();
    } catch (e) {
      toast.error('Erro ao excluir categoria');
    }
  };

  const handleDeleteAll = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('Todas as categorias foram excluídas');
      onUpdate();
      setIsDeleteAllOpen(false);
    } catch (e) {
      toast.error('Erro ao excluir todas as categorias');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar categorias..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-11 rounded-xl bg-background border-muted"
          />
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          {categories.length > 0 && (
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteAllOpen(true)} 
              className="rounded-xl h-11 border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-600 px-4"
              title="Excluir todas"
            >
              <Trash2 size={18} />
            </Button>
          )}
          <Button onClick={() => setIsFormOpen(true)} className="rounded-xl h-11 flex-1 md:flex-initial px-6 gap-2 shrink-0">
            <Plus size={18} />
            Nova Categoria
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-12">
        <AnimatePresence mode="popLayout">
          {filteredCategories.map((cat) => (
            <motion.div
              key={cat.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="border-none shadow-sm ring-1 ring-black/5 hover:ring-primary/20 transition-all overflow-hidden group">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="p-3 rounded-2xl text-white shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    >
                      <DynamicIcon name={cat.icon} size={20} />
                    </div>
                    <span className="font-semibold text-base">{cat.name}</span>
                  </div>
                  <div className="transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(cat.id)}
                      className="h-9 w-9 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Form Modal */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md w-[95vw] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Criar Categoria</DialogTitle>
            <DialogDescription>
              Personalize suas categorias para organizar melhor seus gastos.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-muted-foreground">Nome da Categoria</Label>
                <Input
                  placeholder="Ex: Assinaturas, Férias..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 w-full truncate rounded-xl border-none ring-1 ring-black/10 focus-visible:ring-primary"
                  required
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-muted-foreground">Ícone</Label>
                <ScrollArea className="h-[140px] rounded-xl border-none ring-1 ring-black/10 p-2">
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                    {ICON_OPTIONS.map((icon) => (
                      <Button
                        key={icon}
                        type="button"
                        variant={selectedIcon === icon ? 'default' : 'ghost'}
                        className="h-10 w-full sm:w-10 p-0 rounded-lg"
                        onClick={() => setSelectedIcon(icon)}
                      >
                        <DynamicIcon name={icon} size={18} />
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-muted-foreground">Cor</Label>
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-3 sm:gap-2">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`h-6 w-full aspect-square rounded-full transition-all ring-offset-2 ${
                        selectedColor === color ? 'ring-2 ring-primary scale-110' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" className="w-full h-12 rounded-xl text-base font-bold" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Categoria'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete All Confirmation Modal */}
      <Dialog open={isDeleteAllOpen} onOpenChange={setIsDeleteAllOpen}>
        <DialogContent className="sm:max-w-md w-[90vw] rounded-[2rem] p-6 border-none shadow-2xl">
          <DialogHeader className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-2">
              <AlertTriangle size={28} />
            </div>
            <DialogTitle className="text-xl font-black">Excluir Todas?</DialogTitle>
            <DialogDescription className="text-sm font-medium leading-relaxed">
              Você tem certeza que deseja excluir <span className="font-bold text-foreground">todas as {categories.length} categorias</span>? Isso afetará transações que dependem delas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="secondary"
              onClick={() => setIsDeleteAllOpen(false)}
              className="rounded-xl h-11 font-bold flex-1 bg-muted/50 hover:bg-muted text-muted-foreground"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDeleteAll}
              disabled={loading}
              className="rounded-xl h-11 bg-rose-500 hover:bg-rose-600 text-white font-bold flex-1"
            >
              {loading ? 'Excluindo...' : 'Sim, excluir tudo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
