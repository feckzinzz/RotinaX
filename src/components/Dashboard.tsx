import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, Transaction, Category, ensureDefaultCategories } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Settings as SettingsIcon, User as UserIcon, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Target, Pencil, Home, Banknote } from 'lucide-react';
import TransactionForm from './TransactionForm';
import TransactionList from './TransactionList';
import Settings from './Settings';
import GoalsView from './GoalForm';
import { format, parseISO, startOfMonth, startOfWeek, endOfMonth, endOfWeek, isSameMonth, isSameDay, addDays, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [filterMode, setFilterMode] = useState<'month' | 'day'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'home' | 'goals' | 'settings'>('home');

  const fetchTransactions = async () => {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching transactions:', error);
    } else {
      setTransactions(data || []);
    }
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error fetching categories:', error);
    } else {
      setCategories(data || []);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await ensureDefaultCategories(user.id);
      await Promise.all([fetchTransactions(), fetchCategories()]);
      setLoading(false);
    };
    init();
  }, [user.id]);

  const filteredTransactions = transactions.filter(t => {
    if (filterMode === 'month') {
      return t.date.startsWith(format(currentDate, 'yyyy-MM'));
    } else {
      return t.date === format(currentDate, 'yyyy-MM-dd');
    }
  });

  const totalGains = filteredTransactions
    .filter((t) => t.type === 'gain')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalGains - totalExpenses;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Até logo!');
  };

  const hour = new Date().getHours();
  let greeting = 'Boa noite';
  if (hour >= 5 && hour < 12) greeting = 'Bom dia';
  else if (hour >= 12 && hour < 18) greeting = 'Boa tarde';

  const fullName = user.user_metadata?.full_name || '';
  const firstName = fullName ? fullName.split(' ')[0] : (user.email ? user.email.split('@')[0] : '');
  const capitalizedName = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : 'Usuário';

  const renderCalendar = () => {
    if (filterMode === 'month') {
      const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
      return (
        <div className="grid grid-cols-4 gap-2 p-2">
          {months.map((m, i) => {
            const isSelected = currentDate.getMonth() === i;
            return (
              <button
                key={m}
                onClick={() => {
                  const newDate = new Date(currentDate);
                  newDate.setMonth(i);
                  setCurrentDate(newDate);
                  setIsCalendarOpen(false);
                }}
                className={`py-3 rounded-xl text-sm font-semibold transition-colors ${isSelected ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'}`}
              >
                {m}
              </button>
            )
          })}
        </div>
      );
    } else {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(monthStart);
      const startDate = startOfWeek(monthStart);
      const endDate = endOfWeek(monthEnd);

      const dateFormat = "d";
      const rows = [];
      let days = [];
      let day = startDate;
      let formattedDate = "";

      while (day <= endDate) {
        for (let i = 0; i < 7; i++) {
          formattedDate = format(day, dateFormat);
          const cloneDay = day;
          
          days.push(
            <div
              key={day.toString()}
              onClick={() => {
                setCurrentDate(cloneDay);
                setIsCalendarOpen(false);
              }}
              className={`py-2 flex justify-center items-center rounded-xl cursor-pointer text-sm font-semibold transition-colors ${
                !isSameMonth(day, monthStart)
                  ? "text-muted-foreground/30"
                  : isSameDay(day, currentDate)
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <span>{formattedDate}</span>
            </div>
          );
          day = addDays(day, 1);
        }
        rows.push(
          <div className="grid grid-cols-7 gap-1 w-full" key={`row-${day.toString()}`}>
            {days}
          </div>
        );
        days = [];
      }

      return (
        <div className="p-2 w-full max-w-[320px] mx-auto">
           <div className="grid grid-cols-7 mb-2">
             {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
                <div key={i} className="text-center font-bold text-xs text-muted-foreground">{d}</div>
             ))}
           </div>
           <div className="flex flex-col gap-1">
             {rows}
           </div>
        </div>
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-32 relative min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black shadow-inner animate-in fade-in zoom-in-75 duration-500">
            {user.email?.charAt(0).toUpperCase()}
          </div>
          {activeTab === 'home' && (
            <div className="space-y-0.5">
              <h1 className="text-2xl font-black tracking-tight text-foreground animate-in fade-in slide-in-from-left-4 duration-300">
                {greeting}, {capitalizedName.split(' ')[0]}
              </h1>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
            </div>
          )}
          {activeTab !== 'home' && (
             <h1 className="text-xl font-black tracking-tight text-foreground animate-in fade-in slide-in-from-left-4 duration-300">
               {activeTab === 'goals' ? 'Metas' : 'Ajustes'}
             </h1>
          )}
        </div>
        
        {activeTab === 'home' && (
          <Button
            onClick={() => setIsFormOpen(true)}
            size="sm"
            className="rounded-full shadow-lg h-9 px-4 flex items-center justify-center gap-2 bg-primary text-primary-foreground transition-all hover:scale-105 active:scale-95 animate-in fade-in slide-in-from-right-4 duration-300 font-bold text-xs"
          >
            <Banknote className="w-4 h-4" />
            <span>Lançar</span>
          </Button>
        )}
      </header>

      {activeTab === 'home' && (
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {/* Date Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 w-full bg-card p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border border-border/50 shadow-sm">
              <div className="flex bg-muted/50 p-1 rounded-lg sm:rounded-xl w-full sm:w-auto overflow-x-auto no-scrollbar">
                  <button
                     className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 text-xs font-bold rounded-md sm:rounded-lg transition-all duration-300 ${filterMode === 'month' ? 'bg-background shadow-sm text-foreground scale-100' : 'text-muted-foreground hover:text-foreground scale-95'}`}
                     onClick={() => setFilterMode('month')}
                  >Por Mês</button>
                  <button
                     className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 text-xs font-bold rounded-md sm:rounded-lg transition-all duration-300 ${filterMode === 'day' ? 'bg-background shadow-sm text-foreground scale-100' : 'text-muted-foreground hover:text-foreground scale-95'}`}
                     onClick={() => setFilterMode('day')}
                  >Por Dia</button>
              </div>
              
              <div className="relative w-full sm:w-auto">
                  <button
                      onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                      className="flex items-center justify-between sm:justify-center gap-2 w-full sm:w-56 px-4 py-2.5 sm:py-2.5 bg-muted/20 hover:bg-muted/40 transition-colors border border-transparent hover:border-border rounded-lg sm:rounded-xl text-sm font-bold"
                  >
                      <CalendarIcon className="w-4 h-4 text-primary" />
                      <span>
                         {filterMode === 'month' 
                            ? format(currentDate, "MMMM 'de' yyyy", { locale: ptBR }).replace(/^\w/, c => c.toUpperCase())
                            : format(currentDate, "dd 'de' MMMM", { locale: ptBR }).replace(/^\w/, c => c.toUpperCase())}
                      </span>
                  </button>

                  {isCalendarOpen && (
                     <>
                        <div className="fixed inset-0 z-40 bg-background/50 backdrop-blur-sm sm:hidden" onClick={() => setIsCalendarOpen(false)} />
                        <div className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-full left-0 sm:right-0 sm:left-auto mt-2 w-full sm:w-[340px] bg-card border border-border rounded-t-3xl sm:rounded-3xl shadow-2xl z-50 p-4 transform transition-transform animate-in slide-in-from-bottom-full sm:slide-in-from-top-4">
                           <div className="flex items-center justify-between mb-4 px-2">
                              <button onClick={() => setCurrentDate(filterMode === 'month' ? subMonths(currentDate, 12) : subMonths(currentDate, 1))} className="p-2 hover:bg-muted rounded-full text-foreground/70"><ChevronLeft size={24} /></button>
                              <span className="font-bold text-lg">{format(currentDate, "yyyy")}</span>
                              <button onClick={() => setCurrentDate(filterMode === 'month' ? addMonths(currentDate, 12) : addMonths(currentDate, 1))} className="p-2 hover:bg-muted rounded-full text-foreground/70"><ChevronRight size={24} /></button>
                           </div>
                           {renderCalendar()}
                        </div>
                     </>
                  )}
              </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="p-5 rounded-3xl bg-primary shadow-lg shadow-primary/20 text-primary-foreground">
                 <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-1">Saldo Atual</p>
                 <div className="text-2xl font-black tabular-nums">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(balance)}
                 </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="p-5 rounded-3xl bg-card border border-border/50 shadow-sm">
                 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Ganhos</p>
                 <div className="text-2xl font-bold text-emerald-600 tabular-nums">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalGains)}
                 </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="p-5 rounded-3xl bg-card border border-border/50 shadow-sm">
                 <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Gastos</p>
                 <div className="text-2xl font-bold text-rose-600 tabular-nums">
                   {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalExpenses)}
                 </div>
              </div>
            </motion.div>
          </div>

          {/* Main Content Areas */}
          <div className="w-full">
            <TransactionList transactions={filteredTransactions} categories={categories} onUpdate={fetchTransactions} />
          </div>
      </div>
      )}

      {activeTab === 'goals' && (
         <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <GoalsView user={user} />
         </div>
      )}

      {activeTab === 'settings' && (
         <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Settings user={user} onLogout={handleLogout} />
         </div>
      )}

      {/* Transaction Form Modal */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        user={user}
        categories={categories}
        onUpdate={fetchTransactions}
      />

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-fit bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl rounded-2xl px-2 py-1.5 flex justify-center items-center gap-2 z-40 transition-all">
         <button 
           onClick={() => setActiveTab('home')}
           className={`flex items-center justify-center py-2 px-4 rounded-xl transition-all duration-300 gap-2 ${activeTab === 'home' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-muted/50'}`}
         >
            <Home className="w-4 h-4" />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === 'home' ? 'block' : 'hidden'}`}>Início</span>
         </button>
         
         <button 
           onClick={() => setActiveTab('goals')}
           className={`flex items-center justify-center py-2 px-4 rounded-xl transition-all duration-300 gap-2 ${activeTab === 'goals' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-muted/50'}`}
         >
            <Target className="w-4 h-4" />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === 'goals' ? 'block' : 'hidden'}`}>Metas</span>
         </button>
 
         <button 
           onClick={() => setActiveTab('settings')}
           className={`flex items-center justify-center py-2 px-4 rounded-xl transition-all duration-300 gap-2 ${activeTab === 'settings' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-muted/50'}`}
         >
            <SettingsIcon className="w-4 h-4" />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === 'settings' ? 'block' : 'hidden'}`}>Ajustes</span>
         </button>
      </div>
    </div>
  );
}
