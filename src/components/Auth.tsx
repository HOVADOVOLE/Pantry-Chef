import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '../lib/supabase';

/**
 * Komponenta pro přihlášení a registraci uživatelů.
 * Využívá předpřipravené UI od Supabase.
 */
export default function AuthComponent() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md p-8 bg-base-100 rounded-xl shadow-xl border border-base-200">
        <h2 className="text-3xl font-bold text-center mb-8 text-primary">Přihlášení</h2>
        <Auth
          supabaseClient={supabase}
          appearance={{ 
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'oklch(var(--p))',
                  brandAccent: 'oklch(var(--pf))',
                }
              }
            }
          }}
          providers={[]}
          localization={{
            variables: {
              sign_in: {
                email_label: 'E-mailová adresa',
                password_label: 'Heslo',
                button_label: 'Přihlásit se',
                loading_button_label: 'Přihlašování...',
                link_text: 'Už máš účet? Přihlas se',
              },
              sign_up: {
                email_label: 'E-mailová adresa',
                password_label: 'Heslo',
                button_label: 'Registrovat se',
                loading_button_label: 'Registrace...',
                link_text: 'Nemáš účet? Zaregistruj se',
              },
            }
          }}
        />
      </div>
    </div>
  );
}
