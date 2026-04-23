import React, { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, Goal } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { toast } from 'sonner';
import { Target, Plus, Pencil, Trash2, Calendar, Trophy, ChevronRight, Flame, TrendingUp, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../components/ui/dialog';
import GoalModal from './GoalModal';
import GoalProgress from './GoalProgress';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface GoalsViewProps {
  user: User;
}

export default function GoalsView({ user }: GoalsViewProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<Goal | null>(null);

  const fetchGoals = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching goals:', error);
    } else {
      setGoals(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGoals();
  }, [user.id]);

  const handleDeleteClick = (e: React.MouseEvent, goal: Goal) => {
    e.stopPropagation();
    setGoalToDelete(goal);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!goalToDelete) return;
    try {
      const { error } = await supabase.from('goals').delete().eq('id', goalToDelete.id);
      if (error) throw error;
      toast.success('Meta removida');
      fetchGoals();
      setIsDeleteDialogOpen(false);
      setGoalToDelete(null);
    } catch (e) {
      toast.error('Erro ao remover meta');
    }
  };

  const handleEdit = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsModalOpen(true);
  };

  const handleOpenProgress = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsProgressOpen(true);
  };

  const handleAddNew = () => {
    setSelectedGoal(null);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full max-w-2xl mx-auto pb-12 px-2 sm:px-0">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shadow-inner">
            <Trophy size={18} />
          </div>
          <h2 className="text-xl font-black tracking-tight text-foreground">Objetivos</h2>
        </div>
        <Button 
          onClick={handleAddNew} 
          size="sm"
          className="rounded-full h-9 px-4 flex items-center justify-center gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 font-bold text-[10px] uppercase tracking-widest"
        >
          <Plus size={14} />
          <span>Novo</span>
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {goals.length > 0 ? (
              goals.map((goal) => {
                const isVice = goal.type === 'vice';
                const progress = isVice ? 0 : Math.min(100, Math.max(0, (goal.current_value / goal.target_value) * 100));
                const isCompleted = !isVice && goal.current_value >= goal.target_value;

                return (
                  <motion.div
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div 
                      onClick={() => handleOpenProgress(goal)}
                      className={`p-4 sm:p-5 border border-border/40 bg-card rounded-[2rem] shadow-sm relative group transition-all hover:border-primary/20 hover:shadow-md cursor-pointer overflow-hidden ${isVice ? 'bg-gradient-to-br from-card to-primary/5' : ''}`}
                    >
                      <div className="absolute top-0 right-0 p-4 z-20 flex gap-1">
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleEdit(goal); }} className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm border border-border/20">
                           <Pencil size={12} className="text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={(e) => handleDeleteClick(e, goal)} className="h-8 w-8 rounded-full bg-rose-50/80 backdrop-blur-sm border border-rose-100 text-rose-500">
                           <Trash2 size={12} />
                        </Button>
                      </div>

                      <div className="flex flex-col gap-4 relative z-10">
                        <div className="flex items-start justify-between pr-16 px-1">
                           <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                 <div className={`p-2 rounded-xl ${isVice ? 'bg-amber-100 text-amber-600' : 'bg-primary/10 text-primary'}`}>
                                    {isVice ? <Flame size={18} /> : <TrendingUp size={18} />}
                                 </div>
                                 <h3 className="font-black text-sm text-foreground tracking-tight">{goal.title}</h3>
                              </div>
                              <div className="flex items-center gap-3 mt-1 px-1">
                                {goal.deadline && (
                                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold italic">
                                    <Calendar size={10} className="text-primary/40" />
                                    {format(parseISO(goal.deadline), "dd/MM/yy")}
                                  </div>
                                )}
                                <span className="text-[10px] font-black uppercase tracking-widest text-primary/40">
                                   {isVice ? 'Vencendo Vícios' : 'Financeira'}
                                </span>
                              </div>
                           </div>
                        </div>

                        {!isVice ? (
                           <div className="space-y-3 px-1">
                              <div className="flex justify-between items-end mb-1">
                                 <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Atual</span>
                                    <span className="text-sm font-black text-foreground">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.current_value)}</span>
                                 </div>
                                 <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Alvo</span>
                                    <span className="text-sm font-black text-primary">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(goal.target_value)}</span>
                                 </div>
                              </div>
                              <div className="h-2 w-full bg-muted/40 rounded-full overflow-hidden border border-border/20">
                                 <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    className={`h-full rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-primary'} shadow-sm`}
                                 />
                              </div>
                           </div>
                        ) : (
                          <div className="flex items-center justify-between px-1">
                             <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                <Calendar size={12} className="text-amber-500" />
                                <span>Ver Histórico no Calendário</span>
                             </div>
                             <ChevronRight size={16} className="text-muted-foreground/40 group-hover:translate-x-1 transition-transform" />
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-muted/10 rounded-[2.5rem] border border-dashed border-border/60">
                <div className="w-20 h-20 rounded-full bg-card shadow-inner flex items-center justify-center">
                  <Target size={40} className="text-muted-foreground/30" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground">Sem objetivos no momento</h3>
                  <p className="text-[11px] text-muted-foreground px-12 leading-relaxed">
                    Defina suas metas financeiras ou vença seus vícios hoje mesmo!
                  </p>
                </div>
                <Button onClick={handleAddNew} size="sm" className="rounded-full h-10 px-8 text-[11px] font-black uppercase tracking-[0.15em]">
                  Começar Agora
                </Button>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      <GoalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user}
        goalToEdit={selectedGoal}
        onUpdate={fetchGoals}
      />

      {selectedGoal && (
        <GoalProgress
          goal={selectedGoal}
          isOpen={isProgressOpen}
          onClose={() => setIsProgressOpen(false)}
          onUpdate={fetchGoals}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md w-[90vw] rounded-[2rem] p-6 border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black flex items-center gap-2">
              <AlertCircle className="text-rose-500" size={24} />
              Excluir Meta?
            </DialogTitle>
            <DialogDescription className="text-sm font-medium pt-2">
              Você tem certeza que deseja excluir a meta <span className="font-bold text-foreground">"{goalToDelete?.title}"</span>? Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="ghost"
              onClick={() => setIsDeleteDialogOpen(false)}
              className="rounded-xl h-11 font-bold text-muted-foreground flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={confirmDelete}
              className="rounded-xl h-11 bg-rose-500 hover:bg-rose-600 text-white font-bold flex-1"
            >
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

