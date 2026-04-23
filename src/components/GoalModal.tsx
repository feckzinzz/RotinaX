import React, { useState, useEffect, FormEvent } from 'react';
import { supabase, Goal, GoalType } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';
import { Target, TrendingUp, Calendar, Trophy } from 'lucide-react';
import { format } from 'date-fns';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  goalToEdit?: Goal | null;
  onUpdate: () => void;
}

export default function GoalModal({ isOpen, onClose, user, goalToEdit, onUpdate }: GoalModalProps) {
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<GoalType>('financial');
  const [currentValue, setCurrentValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [start_date, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title);
      setType(goalToEdit.type || 'financial');
      setCurrentValue(goalToEdit.current_value?.toString() || '0');
      setTargetValue(goalToEdit.target_value?.toString() || '100');
      setDeadline(goalToEdit.deadline || '');
      setStartDate(goalToEdit.start_date || format(new Date(), 'yyyy-MM-dd'));
    } else {
      setTitle('');
      setType('financial');
      setCurrentValue('');
      setTargetValue('');
      setDeadline('');
      setStartDate(format(new Date(), 'yyyy-MM-dd'));
    }
  }, [goalToEdit, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error('Preencha o título da meta');
      return;
    }

    setLoading(true);
    try {
      const goalData: any = {
        user_id: user.id,
        title,
        type,
        current_value: type === 'financial' ? parseFloat(currentValue) || 0 : 0,
        target_value: type === 'financial' ? parseFloat(targetValue) || 100 : 1,
        deadline: deadline || null,
        start_date: type === 'vice' ? start_date : null,
      };

      let error;
      if (goalToEdit) {
        const { error: err } = await supabase
          .from('goals')
          .update(goalData)
          .eq('id', goalToEdit.id);
        error = err;
      } else {
        const { error: err } = await supabase
          .from('goals')
          .insert(goalData);
        error = err;
      }

      if (error) throw error;

      toast.success(goalToEdit ? 'Meta atualizada!' : 'Meta criada!');
      onUpdate();
      onClose();
    } catch (err: any) {
      toast.error('Erro ao salvar meta');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md w-[95vw] rounded-[2rem] p-6 border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-black flex items-center gap-2">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
               <Target size={20} />
            </div>
            {goalToEdit ? 'Editar Meta' : 'Nova Meta'}
          </DialogTitle>
          <DialogDescription className="text-xs font-medium text-muted-foreground">
            Escolha o tipo de objetivo e preencha os detalhes abaixo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Tipo de Meta</Label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-2xl">
                <Button 
                   type="button"
                   variant={type === 'financial' ? 'default' : 'ghost'}
                   onClick={() => setType('financial')}
                   className={`h-11 rounded-xl text-xs font-bold transition-all ${type === 'financial' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
                 >
                   Financeiro
                 </Button>
                 <Button 
                   type="button"
                   variant={type === 'vice' ? 'default' : 'ghost'}
                   onClick={() => setType('vice')}
                   className={`h-11 rounded-xl text-xs font-bold transition-all ${type === 'vice' ? 'shadow-lg shadow-primary/20' : 'text-muted-foreground'}`}
                 >
                   Vencer Vício
                 </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">
                {type === 'financial' ? 'Título da Meta' : 'Nome do Vício'}
              </Label>
              <Input 
                placeholder={type === 'financial' ? "Ex: Viagem, Carro, Reserva..." : "Ex: Cigarro, Açúcar, Redes Sociais..."} 
                value={title} 
                onChange={e => setTitle(e.target.value)}
                className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none focus-visible:ring-1 focus-visible:ring-primary/50"
              />
            </div>

            {type === 'financial' ? (
               <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Valor Atual</Label>
                    <Input 
                      type="number"
                      placeholder="R$ 0,00" 
                      value={currentValue} 
                      onChange={e => setCurrentValue(e.target.value)}
                      className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none"
                    />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Valor Final</Label>
                    <Input 
                      type="number"
                      placeholder="R$ 1.000,00" 
                      value={targetValue} 
                      onChange={e => setTargetValue(e.target.value)}
                      className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none"
                    />
                 </div>
               </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Data Inicial</Label>
                   <Input 
                     type="date" 
                     value={start_date} 
                     onChange={e => setStartDate(e.target.value)}
                     className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none"
                   />
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Data Final</Label>
                   <Input 
                     type="date" 
                     value={deadline} 
                     onChange={e => setDeadline(e.target.value)}
                     className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none"
                   />
                </div>
              </div>
            )}

            {type === 'financial' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-1">Data Limite (Opcional)</Label>
                <Input 
                  type="date" 
                  value={deadline} 
                  onChange={e => setDeadline(e.target.value)}
                  className="h-12 rounded-2xl text-sm font-bold bg-muted/20 border-none shadow-none"
                />
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              className="w-full h-12 text-sm font-black rounded-2xl shadow-xl shadow-primary/10 uppercase tracking-widest"
              disabled={loading}
            >
              {loading ? 'Salvando...' : 'Salvar Objetivo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
