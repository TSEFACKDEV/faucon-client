'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Formik, Form } from 'formik';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { IoMailOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline, IoArrowForwardOutline } from 'react-icons/io5';

import { getLoginSchema } from '@/lib/validations';
import { getErrorMessage } from '@/lib/errors';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Logo from '@/components/ui/Logo';
import SiteHeader from '@/components/layout/SiteHeader';
import { useLanguage } from '@/i18n/LanguageProvider';

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const { t, language, tr } = useLanguage();
  const { setUser } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (
    values: LoginFormValues,
    { setSubmitting }: { setSubmitting: (v: boolean) => void }
  ): Promise<void> => {
    try {
      const { user } = await authService.login(values.email, values.password);

      if (!(await authService.ensureAdmin(user))) {
        toast.error(t('login.noAdmin'));
        return;
      }

      setUser(user);
      toast.success(`${t('login.welcomeUser')}, ${user.userName}`);
      router.push('/dashboard');
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, t('login.badCredentials')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-0">
      <SiteHeader />

      <main className="grid min-h-[calc(100vh-72px)] lg:grid-cols-[1fr_1fr]">
        {/* Panneau éditorial */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#061A28] p-12 text-white lg:flex xl:p-16">
          <div className="absolute inset-0 bg-blueprint opacity-60" aria-hidden="true" />
          <div className="relative">
            <Logo tone="white" size={30} />
            <p className="mt-16 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-200">
              {tr('Espace client · Tour de contrôle', 'Client area · Control tower')}
            </p>
            <h1 className="mt-5 max-w-lg font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] xl:text-5xl">
              {tr('Vos conteneurs, du port au dépôt.', 'Your containers, from port to depot.')}
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
              {tr(
                'Position temps réel, alertes d’arrachement, historique et diagnostic des traceurs réunis dans une seule interface.',
                'Real-time position, removal alerts, history and tracker diagnostics gathered in one interface.'
              )}
            </p>
          </div>

          <ul className="relative grid grid-cols-2 border-t border-white/15">
            {[
              tr('Temps réel', 'Real time'),
              tr('Alertes terrain', 'Field alerts'),
              tr('Historique complet', 'Full history'),
              tr('Web + mobile', 'Web + mobile'),
            ].map((item) => (
              <li
                key={item}
                className="border-b border-white/10 py-4 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Formulaire */}
        <section className="flex items-center justify-center px-5 py-14 md:px-10">
          <div className="w-full max-w-md">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary-600">
              {tr('Connexion administrateur', 'Administrator sign in')}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.025em] text-neutral-900">
              {t('login.welcome')}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              {t('login.adminOnly')}
            </p>

            <Formik
              initialValues={{ email: '', password: '' }}
              validationSchema={getLoginSchema(language)}
              validateOnChange={false}
              validateOnBlur={false}
              onSubmit={handleSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
                <Form className="mt-8 flex flex-col gap-5 rounded-[4px] border border-neutral-200 bg-white p-7 md:p-8">
                  <Input
                    label={t('login.email')}
                    name="email"
                    type="email"
                    placeholder="admin@faucon.cm"
                    leftIcon={<IoMailOutline size={18} />}
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email ? errors.email : undefined}
                    autoComplete="email"
                    required
                  />

                  <Input
                    label={t('login.password')}
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    leftIcon={<IoLockClosedOutline size={18} />}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="text-neutral-500 transition-colors hover:text-primary-600"
                        aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                      >
                        {showPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
                      </button>
                    }
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password ? errors.password : undefined}
                    autoComplete="current-password"
                    required
                  />

                  <Button type="submit" variant="primary" size="lg" loading={isSubmitting} fullWidth className="mt-1">
                    {t('login.submit')}
                  </Button>
                </Form>
              )}
            </Formik>

            <Link
              href="/"
              className="group mt-6 inline-flex items-center gap-2 text-xs font-semibold text-primary-700 transition-colors hover:text-primary-900"
            >
              <span aria-hidden="true">←</span> {t('login.back')}
              <IoArrowForwardOutline className="opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <ToastContainer position="top-right" autoClose={3500} closeOnClick pauseOnHover theme="light" />
    </div>
  );
}
