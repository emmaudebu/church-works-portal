import {
    BioData,
    BioFormProps,
    EmergencyFields,
    ExtraFields,
    FaithFields,
    GuarantorFields,
    MaritalStatusField,
    PersonalFields,
    UnitFields,
    WOFBI_LEVELS,
} from '@/Components/Members/Fields';
import ChurchBanner, { ChurchDetails } from '@/Components/ChurchBanner';
import PhotoField from '@/Components/Members/PhotoField';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import TurnstileField from '@/Components/TurnstileField';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Briefcase,
    Camera,
    Check,
    Church,
    HandHeart,
    IdCard,
    KeyRound,
    LucideIcon,
    PenLine,
    ShieldCheck,
    UserRound,
    Users,
} from 'lucide-react';
import {
    ChangeEvent,
    FormEventHandler,
    PropsWithChildren,
    useEffect,
    useRef,
    useState,
} from 'react';

/**
 * Each step has its own colour so people can see where they are at a glance.
 */
const STEPS = [
    {
        title: 'Personal details',
        short: 'You',
        badge: 'bg-primary-700 text-white',
        soft: 'bg-primary-50 text-primary-700',
    },
    {
        title: 'Church and faith',
        short: 'Faith',
        badge: 'bg-amber-500 text-white',
        soft: 'bg-amber-50 text-amber-700',
    },
    {
        title: 'Skills, next of kin and guarantor',
        short: 'Guarantor',
        badge: 'bg-emerald-600 text-white',
        soft: 'bg-emerald-50 text-emerald-700',
    },
    {
        title: 'Passport and declaration',
        short: 'Sign',
        badge: 'bg-sky-600 text-white',
        soft: 'bg-sky-50 text-sky-700',
    },
];

const FIELDS_BY_STEP = [
    [
        'surname',
        'first_name',
        'middle_name',
        'full_name',
        'gender',
        'date_of_birth',
        'marital_status',
        'phone',
        'email',
        'address',
    ],
    [
        'department_id',
        'unit',
        'date_joined',
        'born_again',
        'born_again_on',
        'baptized',
        'baptized_on',
        'foundation_class_on',
        'foundation_certificate',
        'wofbi_levels',
        'wofbi_certificate',
    ],
    [
        'occupation',
        'has_technical_experience',
        'technical_skills',
        'next_of_kin_name',
        'next_of_kin_relationship',
        'next_of_kin_phone',
        'guarantor_name',
        'guarantor_phone',
        'guarantor_address',
    ],
];

function Stepper({ step }: { step: number }) {
    return (
        <ol
            role="progressbar"
            aria-label="Registration progress"
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={step + 1}
            aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
            className="mt-6 grid grid-cols-4"
        >
            {STEPS.map((item, index) => (
                <li
                    key={item.title}
                    className="relative flex flex-col items-center text-center"
                >
                    {index > 0 && (
                        <span
                            aria-hidden="true"
                            className={`absolute right-1/2 top-4 z-0 h-1 w-full -translate-y-1/2 rounded-full ${
                                index <= step
                                    ? 'bg-emerald-500'
                                    : 'bg-neutral-200'
                            }`}
                        />
                    )}
                    <span
                        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition ${
                            index < step
                                ? 'bg-emerald-500 text-white'
                                : index === step
                                  ? `${item.badge} ring-4 ring-gold-300`
                                  : 'border-2 border-neutral-200 bg-white text-neutral-600'
                        }`}
                    >
                        {index < step ? (
                            <Check
                                size={16}
                                strokeWidth={3}
                                aria-hidden="true"
                            />
                        ) : (
                            index + 1
                        )}
                    </span>
                    <span
                        className={`mt-1.5 text-xs ${index === step ? 'font-semibold text-neutral-900' : 'text-neutral-600'}`}
                    >
                        {item.short}
                    </span>
                </li>
            ))}
        </ol>
    );
}

function Panel({
    icon: Icon,
    title,
    tone,
    children,
}: PropsWithChildren<{ icon: LucideIcon; title: string; tone: string }>) {
    return (
        <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-soft sm:p-5">
            <h2 className="mb-4 flex items-center gap-3 font-sans text-base font-semibold">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tone}`}
                >
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                </span>
                {title}
            </h2>
            {children}
        </section>
    );
}

function NameFields({
    data,
    set,
    errors,
}: {
    data: { surname: string; first_name: string; middle_name: string };
    set: (
        field: 'surname' | 'first_name' | 'middle_name',
        value: string,
    ) => void;
    errors: Partial<Record<string, string>>;
}) {
    const fields = [
        ['surname', 'Surname', 'family-name', true],
        ['first_name', 'First name', 'given-name', true],
        ['middle_name', 'Middle name (optional)', 'additional-name', false],
    ] as const;

    return (
        <div className="grid gap-4 sm:grid-cols-3">
            {fields.map(([name, label, autoComplete, required]) => (
                <div key={name}>
                    <InputLabel htmlFor={name} value={label} />
                    <TextInput
                        id={name}
                        value={data[name]}
                        autoComplete={autoComplete}
                        required={required}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            set(name, e.target.value)
                        }
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={
                            errors[name] ??
                            (name === 'surname' ? errors.full_name : undefined)
                        }
                        className="mt-2"
                    />
                </div>
            ))}
        </div>
    );
}

function Review({ rows }: { rows: [string, string][] }) {
    return (
        <dl className="grid gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 text-sm sm:grid-cols-2">
            {rows.map(([label, value]) => (
                <div key={label} className="bg-white p-3">
                    <dt className="text-xs uppercase tracking-wide text-neutral-600">
                        {label}
                    </dt>
                    <dd className="mt-0.5 font-medium">{value || '—'}</dd>
                </div>
            ))}
        </dl>
    );
}

/**
 * What has been typed so far is kept in this tab, so a reload (a site update,
 * a refresh, or the phone closing the tab in the background) does not wipe
 * the form. Files, passwords and the declaration are never kept.
 */
const DRAFT_KEY = 'register-draft';
const NOT_KEPT = [
    'foundation_certificate',
    'wofbi_certificate',
    'photo',
    'declaration',
    'password',
    'password_confirmation',
    'turnstile_token',
];

type Draft = { step: number; data: Record<string, unknown> };

function readDraft(): Draft | null {
    try {
        const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null');

        return draft && typeof draft.step === 'number' && draft.data
            ? draft
            : null;
    } catch {
        return null;
    }
}

function saveDraft(step: number, data: Record<string, unknown>) {
    try {
        sessionStorage.setItem(
            DRAFT_KEY,
            JSON.stringify({
                step,
                data: Object.fromEntries(
                    Object.entries(data).filter(
                        ([field]) => !NOT_KEPT.includes(field),
                    ),
                ),
            }),
        );
    } catch {
        // Private browsing can refuse storage; the form still works without it.
    }
}

function forgetDraft() {
    try {
        sessionStorage.removeItem(DRAFT_KEY);
    } catch {
        // Nothing was kept.
    }
}

function yesNo(answer: boolean | null) {
    return answer === null ? '' : answer ? 'Yes' : 'No';
}

export default function Register({
    church,
    departments,
}: {
    church: ChurchDetails;
    departments: { id: number; name: string; units: string[] }[];
}) {
    const [draft] = useState(readDraft);
    const restored =
        !!draft &&
        (draft.step > 0 || !!draft.data.surname || !!draft.data.first_name);
    const [step, setStep] = useState(() =>
        Math.min(draft?.step ?? 0, STEPS.length - 1),
    );
    const heading = useRef<HTMLHeadingElement>(null);

    const { data, setData, post, processing, errors, clearErrors } = useForm<
        BioData & {
            surname: string;
            first_name: string;
            middle_name: string;
            department_id: string;
            photo: File | null;
            declaration: boolean;
            password: string;
            password_confirmation: string;
            turnstile_token: string;
        }
    >({
        surname: '',
        first_name: '',
        middle_name: '',
        full_name: '',
        gender: '',
        date_of_birth: '',
        phone: '+234',
        email: '',
        address: '',
        department_id:
            departments.length === 1 ? String(departments[0].id) : '',
        unit: '',
        date_joined: '',
        born_again: null,
        born_again_on: '',
        baptized: null,
        baptized_on: '',
        foundation_class_done: false,
        foundation_class_on: '',
        wofbi_done: false,
        wofbi_levels: [],
        foundation_certificate: null,
        wofbi_certificate: null,
        next_of_kin_name: '',
        next_of_kin_relationship: '',
        next_of_kin_phone: '+234',
        occupation: '',
        has_technical_experience: null,
        technical_skills: [],
        marital_status: '',
        guarantor_name: '',
        guarantor_phone: '+234',
        guarantor_address: '',
        photo: null,
        declaration: false,
        password: '',
        password_confirmation: '',
        turnstile_token: '',
        ...draft?.data,
    });
    const [turnstileKey, setTurnstileKey] = useState(0);

    useEffect(() => saveDraft(step, data), [step, data]);

    const first = useRef(true);

    useEffect(() => {
        if (first.current) {
            first.current = false;

            return;
        }

        window.scrollTo(0, 0);
        heading.current?.focus();
    }, [step]);

    const form: BioFormProps = {
        data,
        set: (field, value) => setData(field, value as never),
        errors,
    };

    const fullName = [data.surname, data.first_name, data.middle_name]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(' ');

    const next: FormEventHandler = (e) => {
        e.preventDefault();

        if (step < 3) {
            post(route('register.check', { step: step + 1 }), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    clearErrors();
                    setStep(step + 1);
                },
            });

            return;
        }

        post(route('register'), {
            forceFormData: true,
            onSuccess: forgetDraft,
            onError: (failed) => {
                setTurnstileKey((key) => key + 1);

                const earlier = FIELDS_BY_STEP.findIndex((fields) =>
                    Object.keys(failed).some((error) =>
                        fields.includes(error.split('.')[0]),
                    ),
                );

                if (earlier !== -1) {
                    setStep(earlier);
                }
            },
        });
    };

    const department = departments.find(
        (item) => String(item.id) === data.department_id,
    );
    const churchName = [church.name, church.branch].filter(Boolean).join(', ');
    const current = STEPS[step];

    return (
        <GuestLayout wide withLogo={false}>
            <Head title="Register" />

            <ChurchBanner
                church={church}
                title={
                    departments.length === 1
                        ? `${departments[0].name} form`
                        : 'Workers registration form'
                }
            />

            <Stepper step={step} />

            <div className="mt-6 flex items-center gap-3">
                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${current.soft}`}
                >
                    Step {step + 1} of {STEPS.length}
                </span>
            </div>
            <h1
                ref={heading}
                tabIndex={-1}
                className="mt-2 text-2xl focus:outline-none"
            >
                {current.title}
            </h1>
            <div className="gold-rule mb-6" />

            {restored && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">
                    <p>
                        We kept what you typed earlier. Your passport photo
                        needs choosing again.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            forgetDraft();
                            window.location.reload();
                        }}
                        className="rounded-lg font-semibold underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                    >
                        Start again
                    </button>
                </div>
            )}

            <form onSubmit={next} className="space-y-5">
                {step === 0 && (
                    <>
                        <Panel
                            icon={UserRound}
                            title="Your name"
                            tone={current.soft}
                        >
                            <NameFields
                                data={data}
                                set={(field, value) => setData(field, value)}
                                errors={errors}
                            />
                        </Panel>
                        <Panel
                            icon={IdCard}
                            title="About you"
                            tone={current.soft}
                        >
                            <div className="space-y-4">
                                <PersonalFields form={form} withName={false} />
                                <MaritalStatusField form={form} required />
                            </div>
                        </Panel>
                    </>
                )}

                {step === 1 && (
                    <>
                        <Panel
                            icon={Church}
                            title="Department and unit"
                            tone={current.soft}
                        >
                            <div className="space-y-4">
                                {departments.length !== 1 && (
                                    <div>
                                        <InputLabel
                                            htmlFor="department_id"
                                            value="Department"
                                        />
                                        <select
                                            id="department_id"
                                            value={data.department_id}
                                            required
                                            onChange={(e) =>
                                                setData({
                                                    ...data,
                                                    department_id:
                                                        e.target.value,
                                                    unit: '',
                                                })
                                            }
                                            className="mt-1 block w-full rounded-lg border-neutral-200 focus:border-primary-700 focus:ring-primary-700"
                                        >
                                            <option value="">Choose</option>
                                            {departments.map((item) => (
                                                <option
                                                    key={item.id}
                                                    value={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.department_id}
                                            className="mt-2"
                                        />
                                    </div>
                                )}
                                <UnitFields
                                    form={form}
                                    units={department?.units}
                                />
                            </div>
                        </Panel>
                        <Panel
                            icon={HandHeart}
                            title="Your walk with God"
                            tone={current.soft}
                        >
                            <FaithFields form={form} withCertificates={false} />
                        </Panel>
                    </>
                )}

                {step === 2 && (
                    <>
                        <Panel
                            icon={Briefcase}
                            title="Work and skills"
                            tone={current.soft}
                        >
                            <ExtraFields
                                form={form}
                                withMaritalStatus={false}
                            />
                        </Panel>
                        <Panel
                            icon={Users}
                            title="Next of kin"
                            tone={current.soft}
                        >
                            <EmergencyFields form={form} />
                        </Panel>
                        <Panel
                            icon={ShieldCheck}
                            title="Guarantor"
                            tone={current.soft}
                        >
                            <GuarantorFields
                                form={form}
                                church={churchName}
                                required
                            />
                        </Panel>
                    </>
                )}

                {step === 3 && (
                    <>
                        <Panel
                            icon={Camera}
                            title="Passport photograph"
                            tone={current.soft}
                        >
                            <PhotoField
                                name={fullName}
                                required
                                error={errors.photo}
                                onChange={(file) => setData('photo', file)}
                            />
                        </Panel>
                        <Panel
                            icon={IdCard}
                            title="Check your details"
                            tone={current.soft}
                        >
                            <Review
                                rows={[
                                    ['Full name', fullName],
                                    ['Phone', data.phone],
                                    ['Email', data.email],
                                    ['Department', department?.name ?? ''],
                                    ['Unit', data.unit],
                                    ['Born again', yesNo(data.born_again)],
                                    ['Baptised', yesNo(data.baptized)],
                                    [
                                        'WOFBI',
                                        data.wofbi_done
                                            ? WOFBI_LEVELS.filter((level) =>
                                                  data.wofbi_levels.includes(
                                                      level.value,
                                                  ),
                                              )
                                                  .map((level) => level.short)
                                                  .join(', ')
                                            : 'No',
                                    ],
                                    ['Next of kin', data.next_of_kin_name],
                                    ['Guarantor', data.guarantor_name],
                                ]}
                            />
                            <p className="mt-3 text-sm text-neutral-600">
                                Once approved, your name, unit and photo can
                                appear on your department's public page. You can
                                turn this off in your profile.
                            </p>
                        </Panel>
                        <Panel
                            icon={PenLine}
                            title="Declaration"
                            tone={current.soft}
                        >
                            <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-gold-300 bg-gold-50 p-4 text-sm leading-relaxed">
                                <input
                                    type="checkbox"
                                    checked={data.declaration}
                                    required
                                    onChange={(e) =>
                                        setData('declaration', e.target.checked)
                                    }
                                    className="mt-1 h-5 w-5 shrink-0 rounded border-gold-700 text-primary-700 focus:ring-primary-700"
                                />
                                <span>
                                    I,{' '}
                                    <strong className="font-semibold">
                                        {fullName || 'the applicant'}
                                    </strong>
                                    , hereby declare that every information
                                    provided herein is true and I pledge to
                                    abide by the rules and regulations of the{' '}
                                    {department?.name ?? 'Unit'}.{' '}
                                    <strong className="font-semibold">
                                        Amen.
                                    </strong>
                                </span>
                            </label>
                            <InputError
                                message={errors.declaration}
                                className="mt-2"
                            />
                        </Panel>
                        <Panel
                            icon={KeyRound}
                            title="Create your password"
                            tone={current.soft}
                        >
                            <div className="space-y-4">
                                <div>
                                    <InputLabel
                                        htmlFor="password"
                                        value="Password"
                                    />
                                    <PasswordInput
                                        id="password"
                                        value={data.password}
                                        autoComplete="new-password"
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                        required
                                        className="mt-1 block w-full"
                                    />
                                    <InputError
                                        message={errors.password}
                                        className="mt-2"
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="password_confirmation"
                                        value="Confirm password"
                                    />
                                    <PasswordInput
                                        id="password_confirmation"
                                        value={data.password_confirmation}
                                        autoComplete="new-password"
                                        onChange={(e) =>
                                            setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className="mt-1 block w-full"
                                    />
                                </div>
                                <TurnstileField
                                    onToken={(token) =>
                                        setData('turnstile_token', token)
                                    }
                                    resetKey={turnstileKey}
                                    error={errors.turnstile_token}
                                />
                            </div>
                        </Panel>
                    </>
                )}

                <div className="flex items-center justify-between pt-2">
                    {step > 0 ? (
                        <SecondaryButton onClick={() => setStep(step - 1)}>
                            Back
                        </SecondaryButton>
                    ) : (
                        <Link
                            href={route('login')}
                            className="rounded-lg text-sm text-neutral-600 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
                        >
                            Already registered?
                        </Link>
                    )}
                    <PrimaryButton disabled={processing}>
                        {step === 3 ? 'Submit registration' : 'Continue'}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
