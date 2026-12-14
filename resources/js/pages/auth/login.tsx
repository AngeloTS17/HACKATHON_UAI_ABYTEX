import { Form, Head } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Iniciar sesión" />

            <header className="auth-form-header">
                <h1 id="login-title" className="auth-form-title">
                    Inicia sesión
                </h1>
                <p className="auth-form-description">
                    Accede al seguimiento de tus proyectos.
                </p>
            </header>

            {status && (
                <div className="auth-status" role="status" aria-live="polite">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="auth-form"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="auth-fields">
                            <div className="auth-field-group">
                                <Label htmlFor="email" className="auth-label">
                                    Correo electrónico
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    spellCheck={false}
                                    className="auth-input"
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={
                                        errors.email ? 'email-error' : undefined
                                    }
                                />
                                <InputError
                                    id="email-error"
                                    message={errors.email}
                                    className="auth-field-error"
                                />
                            </div>

                            <div className="auth-field-group">
                                <div className="auth-password-heading">
                                    <Label
                                        htmlFor="password"
                                        className="auth-label"
                                    >
                                        Contraseña
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="auth-inline-link"
                                        >
                                            ¿Olvidaste tu contraseña?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    className="auth-input"
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                />
                                <InputError
                                    id="password-error"
                                    message={errors.password}
                                    className="auth-field-error"
                                />
                            </div>

                            <Label htmlFor="remember" className="auth-remember">
                                <Checkbox
                                    id="remember"
                                    name="remember"
                                    className="auth-checkbox"
                                />
                                <span>Recordar mi sesión</span>
                            </Label>

                            <Button
                                type="submit"
                                className="auth-submit"
                                disabled={processing}
                                aria-busy={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                {processing
                                    ? 'Iniciando sesión…'
                                    : 'Entrar al espacio'}
                                {!processing && (
                                    <ArrowRight aria-hidden="true" />
                                )}
                            </Button>
                        </div>

                        <div className="auth-register-prompt">
                            <span>¿Necesitas una cuenta?</span>
                            <TextLink
                                href={register()}
                                className="auth-inline-link"
                            >
                                Crear cuenta
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            <p className="auth-form-footnote">
                Al ingresar, solo verás los proyectos habilitados para tu
                organización.
            </p>
        </>
    );
}
