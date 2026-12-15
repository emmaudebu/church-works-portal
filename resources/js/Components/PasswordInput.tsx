import TextInput from '@/Components/TextInput';
import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, InputHTMLAttributes, useState } from 'react';

/** A password field with an eye button that shows or hides what was typed. */
export default forwardRef(function PasswordInput(
    {
        className = '',
        ...props
    }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
        isFocused?: boolean;
    },
    ref,
) {
    const [visible, setVisible] = useState(false);

    return (
        <div className={`relative ${className}`}>
            <TextInput
                {...props}
                ref={ref}
                type={visible ? 'text' : 'password'}
                className="block w-full pr-11"
            />
            <button
                type="button"
                onClick={() => setVisible((shown) => !shown)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-neutral-600 transition hover:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
            >
                {visible ? (
                    <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                    <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
                )}
            </button>
        </div>
    );
});
