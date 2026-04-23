import React, { useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { LogOut, Camera, Lock, Sun, Moon, ShieldCheck, ChevronRight } from 'lucide-react';

interface SettingsProps {
  user: User;
  onLogout: () => void;
}

export default function Settings({ user, onLogout }: SettingsProps) {
  const [uploading, setUploading] = useState(false);

  const handleResetPassword = async () => {
    if (!user.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: window.location.origin
    });
    if (error) toast.error('Erro ao enviar link: ' + error.message);
    else toast.success('Link de redefinição enviado para ' + user.email);
  }

  return (
    <div className="w-full max-w-lg mx-auto pb-12 px-4 sm:px-0">
        <div className="flex flex-col items-center mb-10 gap-4 pt-8">
            <div className="relative">
              <div className="relative group">
                <div className="w-28 h-28 rounded-full bg-primary/5 flex items-center justify-center text-primary text-4xl font-black border-4 border-card shadow-2xl ring-1 ring-primary/10 overflow-hidden">
                   {user.email?.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-black text-foreground tracking-tight">
                {user.user_metadata?.full_name || capitalizedName(user)}
              </h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/10">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{user.email}</p>
              </div>
            </div>
        </div>

        <div className="space-y-4">
          <div className="group">
            <button 
              onClick={handleResetPassword}
              className="w-full flex items-center justify-between p-5 bg-card border border-border/50 rounded-[2rem] shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.98] text-left"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Lock size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-foreground">Redefinir Senha</h3>
                  <p className="text-[10px] text-muted-foreground font-medium">Link será enviado por e-mail</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="pt-6">
             <Button 
               variant="ghost" 
               onClick={onLogout} 
               className="w-full h-14 rounded-[2rem] text-rose-500 hover:bg-rose-50 hover:text-rose-600 font-black text-sm uppercase tracking-widest gap-3 transition-colors"
             >
                <LogOut className="w-5 h-5" />
                Sair da Conta
             </Button>
          </div>
        </div>
    </div>
  );
}

function capitalizedName(user: User) {
  const email = user.email || '';
  const base = user.user_metadata?.full_name || email.split('@')[0];
  return base.charAt(0).toUpperCase() + base.slice(1);
}
