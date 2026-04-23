import React, { useState, useEffect } from 'react';
import { supabase, Goal, GoalLog, GoalHistory } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, startOfToday, isAfter, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertCircle, Plus, TrendingUp, History, Flame, ArrowUpCircle } from 'lucide-react';
import { toast } from 'sonner';

interface GoalProgressProps {
  goal: Goal;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

export default function GoalProgress({ goal, isOpen, onClose, onUpdate }: GoalProgressProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [logs, setLogs] = useState<GoalLog[]>([]);
  const [history, setHistory] = useState<GoalHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [newAmount, setNewAmount] = useState('');
  const [view, setView] = useState<'status' | 'history'>(goal.type === 'vice' ? 'status' : 'history');

  useEffect(() => {
    if (isOpen) {
      if (goal.type === 'vice') {
        fetchLogs();
      } else {
        fetchHistory();
      }
    }
  }, [isOpen, goal.id, goal.type]);

  const fetchLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('goal_logs')
        .select('*')
        .eq('goal_id', goal.id);
      
      if (!error && data) {
        setLogs(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('goal_history')
        .select('*')
        .eq('goal_id', goal.id)
        .order('date', { ascending: false });
      
      if (!error && data) {
        setHistory(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkDay = async (e: React.MouseEvent, date: Date, status: 'success' | 'failure') => {
    e.stopPropagation(); // Previne fechamento indesejado
    
    if (isAfter(date, startOfToday())) {
      toast.error('Não é possível marcar dias futuros');
      return;
    }

    const dateStr = format(date, 'yyyy-MM-dd');
    const existingLog = logs.find(l => l.date === dateStr);

    setLoading(true);
    try {
      if (existingLog) {
        if (existingLog.status === status) {
          await supabase.from('goal_logs').delete().eq('id', existingLog.id);
        } else {
          await supabase.from('goal_logs').update({ status }).eq('id', existingLog.id);
        }
      } else {
        await supabase.from('goal_logs').insert({
          goal_id: goal.id,
          date: dateStr,
          status
        });
      }
      fetchLogs();
    } catch (e) {
      toast.error('Erro ao registrar progresso');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBalance = async () => {
    const amount = parseFloat(newAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Insira um valor válido');
      return;
    }

    setLoading(true);
    try {
      // 1. Add to history
      const { error: histError } = await supabase.from('goal_history').insert({
        goal_id: goal.id,
        amount: amount,
        description: 'Lançamento manual',
        date: format(new Date(), 'yyyy-MM-dd')
      });

      if (histError) throw histError;

      // 2. Update goal current_value
      const { error: goalError } = await supabase
        .from('goals')
        .update({ current_value: (goal.current_value || 0) + amount })
        .eq('id', goal.id);

      if (goalError) throw goalError;

      toast.success('Saldo atualizado!');
      setNewAmount('');
      fetchHistory();
      if (onUpdate) onUpdate();
    } catch (e: any) {
      toast.error('Erro ao atualizar: ' + (e.message || 'Erro desconhecido'));
    } finally {
      setLoading(false);
    }
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getDayStatus = (date: Date) => {
    const log = logs.find(l => l.date === format(date, 'yyyy-MM-dd'));
    return log?.status || null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !loading && onClose()}>
      <DialogContent className="sm:max-w-md w-[95vw] rounded-[2rem] p-6 border-none shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="mb-4">
          <div className="flex items-center gap-2 mb-1">
             <div className={`p-1.5 rounded-lg ${goal.type === 'vice' ? 'bg-amber-100 text-amber-600' : 'bg-primary/10 text-primary'}`}>
                {goal.type === 'vice' ? <Flame size={16} /> : <TrendingUp size={16} />}
             </div>
             <DialogTitle className="text-xl font-black">{goal.title}</DialogTitle>
          </div>
          <DialogDescription className="text-xs font-medium">
            {goal.type === 'vice' ? 'Acompanhe sua disciplina diária.' : 'Gerencie suas economias para este objetivo.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-6 no-scrollbar">
           {goal.type === 'vice' ? (
              <div className="space-y-6">
                 <div className="flex items-center justify-between px-2">
                    <h4 className="font-black text-sm uppercase tracking-widest text-primary">
                       {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                    </h4>
                    <div className="flex gap-1">
                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}>
                          <ChevronLeft size={18} />
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}>
                          <ChevronRight size={18} />
                       </Button>
                    </div>
                 </div>

                 <div className="grid grid-cols-7 gap-2 text-center">
                    {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
                       <span key={`${d}-${i}`} className="text-[10px] font-black text-muted-foreground/50">{d}</span>
                    ))}
                    {days.map(day => {
                       const status = getDayStatus(day);
                       const isFuture = isAfter(day, startOfToday());
                       
                       return (
                         <div key={day.toString()} className="aspect-square flex flex-col items-center justify-center gap-1">
                            <button
                              disabled={isFuture || loading}
                              onClick={(e) => handleMarkDay(e, day, status === 'success' ? 'failure' : 'success')}
                              className={`w-full h-full rounded-xl flex items-center justify-center transition-all ${
                                 status === 'success' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' :
                                 status === 'failure' ? 'bg-rose-500 text-white shadow-lg shadow-rose-200' :
                                 isFuture ? 'opacity-20 bg-muted/50 cursor-not-allowed' : 'bg-muted/40 hover:bg-muted/60'
                              }`}
                            >
                               <span className="text-[10px] font-bold">{format(day, 'd')}</span>
                            </button>
                         </div>
                       )
                    })}
                 </div>

                 <div className="flex gap-2 p-4 bg-muted/20 rounded-2xl border border-border/50">
                    <div className="flex-1 flex items-center gap-2">
                       <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                       <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Sucesso</span>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                       <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                       <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Falha</span>
                    </div>
                    <div className="flex-1 flex items-center gap-2">
                       <div className="w-2.5 h-2.5 rounded-full bg-muted/50" />
                       <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">Pendente</span>
                    </div>
                 </div>
              </div>
           ) : (
              <div className="space-y-6">
                 {/* Update Balance UI */}
                 <div className="p-5 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-4">
                    <div className="flex items-center gap-2">
                       <ArrowUpCircle size={18} className="text-primary" />
                       <h4 className="text-xs font-black uppercase tracking-widest text-primary">Atualizar Saldo</h4>
                    </div>
                    <div className="flex gap-2">
                       <Input 
                          type="number" 
                          placeholder="Valor (R$)" 
                          value={newAmount} 
                          onChange={e => setNewAmount(e.target.value)}
                          className="h-11 rounded-xl bg-background border-none shadow-sm font-bold text-sm"
                       />
                       <Button 
                          onClick={handleUpdateBalance} 
                          disabled={loading}
                          className="h-11 rounded-xl px-6 font-black uppercase tracking-widest text-[10px]"
                       >
                          Lançar
                       </Button>
                    </div>
                 </div>

                 {/* History List */}
                 <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                       <History size={14} className="text-muted-foreground" />
                       <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Histórico de Lançamentos</h4>
                    </div>
                    <div className="space-y-2">
                       {history.length > 0 ? history.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-border/40">
                             <div className="flex flex-col">
                                <span className="text-xs font-black text-foreground">
                                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.amount)}
                                </span>
                                <span className="text-[9px] font-medium text-muted-foreground uppercase tracking-widest">
                                   {format(parseISO(item.date), "dd 'de' MMMM", { locale: ptBR })}
                                </span>
                             </div>
                             <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg">
                                <Plus size={12} strokeWidth={3} />
                             </div>
                          </div>
                       )) : (
                          <div className="py-10 text-center space-y-2">
                             <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Nenhum lançamento ainda</p>
                          </div>
                       )}
                    </div>
                 </div>
              </div>
           )}
        </div>

        <div className="pt-4 mt-auto">
           <Button variant="secondary" className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-[10px]" onClick={onClose}>
              Fechar
           </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
