import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { ChangeEvent, PropsWithChildren, useState } from 'react';

const MAX_CERTIFICATE_BYTES = 8 * 1024 * 1024;

export type BioData = {
    full_name: string;
    gender: string;
    date_of_birth: string;
    phone: string;
    email: string;
    address: string;
    unit: string;
    date_joined: string;
    foundation_class_done: boolean;
    foundation_class_on: string;
    wofbi_done: boolean;
    wofbi_levels: string[];
    foundation_certificate: File | null;
    wofbi_certificate: File | null;
    born_again: boolean | null;
    born_again_on: string;
    baptized: boolean | null;
    baptized_on: string;
    next_of_kin_name: string;
    next_of_kin_relationship: string;
    next_of_kin_phone: string;
    occupation: string;
    has_technical_experience: boolean | null;
    technical_skills: string[];
    marital_status: string;
    guarantor_name: string;
    guarantor_phone: string;
    guarantor_address: string;
};

type Answer =
    | 'born_again'
    | 'baptized'
    | 'foundation_class_done'
    | 'wofbi_done'
    | 'has_technical_experience';

export type BioFormProps = {
    data: BioData;
    set: (field: keyof BioData, value: BioData[keyof BioData]) => void;
    errors: Partial<Record<string, string>>;
};

const selectClass =
    'mt-1 block w-full rounded-lg border-neutral-200 focus:border-primary-700 focus:ring-primary-700';

export const WOFBI_LEVELS = [
    { value: 'bcc', short: 'BCC', name: 'Basic Certificate Course' },
    { value: 'lcc', short: 'LCC', name: 'Leadership Certificate Course' },
    { value: 'ldc', short: 'LDC', name: 'Leadership Diploma Course' },
];

const SKILLS = [
    'Sound mixing',
    'Video editing',
    'Camera',
    'Live streaming',
    'Lighting',
    'Graphics',
    'Presentation software',
];

function Field({
    id,
    label,
    error,
    children,
}: PropsWithChildren<{ id: string; label: string; error?: string }>) {
    return (
        <div>
            <InputLabel htmlFor={id} value={label} />
            {children}
            <InputError message={error} className="mt-2" />
        </div>
    );
}

function Text({
    form,
    name,
    label,
    type = 'text',
    required = false,
    ...props
}: {
    form: BioFormProps;
    name: keyof BioData;
    label: string;
    type?: string;
    required?: boolean;
    autoComplete?: string;
    max?: string;
}) {
    return (
        <Field
            id={name}
            label={required ? label : `${label} (optional)`}
            error={form.errors[name]}
        >
            <TextInput
                {...props}
                id={name}
                type={type}
                value={form.data[name] as string}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    form.set(name, e.target.value)
                }
                required={required}
                className="mt-1 block w-full"
            />
        </Field>
    );
}

function Choice({
    form,
    name,
    label,
    options,
    required = false,
}: {
    form: BioFormProps;
    name: keyof BioData;
    label: string;
    options: string[];
    required?: boolean;
}) {
    return (
        <Field
            id={name}
            label={required ? label : `${label} (optional)`}
            error={form.errors[name]}
        >
            <select
                id={name}
                value={form.data[name] as string}
                required={required}
                onChange={(e) => form.set(name, e.target.value)}
                className={selectClass}
            >
                <option value="">Choose</option>
                {options.map((option) => (
                    <option key={option} value={option.toLowerCase()}>
                        {option}
                    </option>
                ))}
            </select>
        </Field>
    );
}

/**
 * A yes or no question as two large buttons. Details that only matter after a
 * "yes", such as a date or a certificate, open underneath it.
 */
function Question({
    form,
    name,
    label,
    children,
}: PropsWithChildren<{ form: BioFormProps; name: Answer; label: string }>) {
    const answer = form.data[name];

    return (
        <fieldset
            className={`rounded-xl border p-4 transition ${
                answer
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-neutral-200 bg-white'
            }`}
        >
            <legend className="sr-only">{label}</legend>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                    aria-hidden="true"
                    className="text-sm font-medium text-neutral-900"
                >
                    {label}
                </span>
                <div className="flex gap-2">
                    {[true, false].map((value) => (
                        <label
                            key={String(value)}
                            className={`flex min-w-16 cursor-pointer items-center justify-center rounded-full border px-4 py-1.5 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-primary-700 focus-within:ring-offset-1 ${
                                answer === value
                                    ? value
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-neutral-600 bg-neutral-600 text-white'
                                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-600'
                            }`}
                        >
                            <input
                                type="radio"
                                name={name}
                                checked={answer === value}
                                onChange={() => form.set(name, value)}
                                className="sr-only"
                            />
                            {value ? 'Yes' : 'No'}
                        </label>
                    ))}
                </div>
            </div>
            <InputError message={form.errors[name]} className="mt-2" />
            {answer && children && (
                <div className="mt-4 space-y-4">{children}</div>
            )}
        </fieldset>
    );
}

function CertificateUpload({
    form,
    certificate,
    certificateUrl,
    label = 'Upload your certificate (PDF or photo)',
}: {
    form: BioFormProps;
    certificate: 'foundation_certificate' | 'wofbi_certificate';
    certificateUrl?: string | null;
    label?: string;
}) {
    const id = `${certificate}-input`;
    const [tooLarge, setTooLarge] = useState(false);

    const choose = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        const fits = !file || file.size <= MAX_CERTIFICATE_BYTES;

        setTooLarge(!fits);
        form.set(certificate, fits ? file : null);

        if (!fits) {
            e.target.value = '';
        }
    };

    return (
        <div className="rounded-lg border border-dashed border-gold-300 bg-gold-50 p-3">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            {certificateUrl && (
                <a
                    href={certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block text-sm text-primary-700 underline"
                >
                    View the certificate on file
                </a>
            )}
            <input
                id={id}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={choose}
                className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary-700 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-white"
            />
            {form.data[certificate] && (
                <p className="mt-1 text-sm text-success">
                    Selected: {form.data[certificate].name}
                </p>
            )}
            <InputError
                message={
                    tooLarge
                        ? 'That file is too large. Please use one up to 8 MB.'
                        : form.errors[certificate]
                }
                className="mt-2"
            />
        </div>
    );
}

function WofbiLevels({ form }: { form: BioFormProps }) {
    const levels = form.data.wofbi_levels;

    const toggle = (level: string) =>
        form.set(
            'wofbi_levels',
            levels.includes(level)
                ? levels.filter((item) => item !== level)
                : [...levels, level],
        );

    return (
        <fieldset>
            <legend className="text-sm font-medium">
                Which courses have you finished?
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {WOFBI_LEVELS.map((level) => (
                    <label
                        key={level.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition focus-within:ring-2 focus-within:ring-primary-700 ${
                            levels.includes(level.value)
                                ? 'border-primary-700 bg-primary-700 text-white'
                                : 'border-neutral-200 bg-white hover:border-primary-700'
                        }`}
                    >
                        <input
                            type="checkbox"
                            checked={levels.includes(level.value)}
                            onChange={() => toggle(level.value)}
                            className="sr-only"
                        />
                        <span className="text-base font-bold">
                            {level.short}
                        </span>
                        <span className="text-xs leading-tight opacity-90">
                            {level.name}
                        </span>
                    </label>
                ))}
            </div>
            <InputError message={form.errors.wofbi_levels} className="mt-2" />
        </fieldset>
    );
}

function SkillsInput({ form }: { form: BioFormProps }) {
    const [draft, setDraft] = useState('');
    const skills = form.data.technical_skills;

    const toggle = (skill: string) =>
        form.set(
            'technical_skills',
            skills.includes(skill)
                ? skills.filter((item) => item !== skill)
                : [...skills, skill],
        );

    const addDraft = () => {
        const skill = draft.trim();

        if (skill && !skills.includes(skill)) {
            toggle(skill);
        }

        setDraft('');
    };

    return (
        <div>
            <InputLabel
                htmlFor="skill-draft"
                value="Technical skills (optional)"
            />
            <div className="mt-2 flex flex-wrap gap-2">
                {[...new Set([...SKILLS, ...skills])].map((skill) => (
                    <button
                        key={skill}
                        type="button"
                        aria-pressed={skills.includes(skill)}
                        onClick={() => toggle(skill)}
                        className={`rounded-full border px-3 py-1 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                            skills.includes(skill)
                                ? 'border-primary-700 bg-primary-700 text-white'
                                : 'border-neutral-200 text-neutral-600'
                        }`}
                    >
                        {skill}
                    </button>
                ))}
            </div>
            <TextInput
                id="skill-draft"
                value={draft}
                placeholder="Add another and press Enter"
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setDraft(e.target.value)
                }
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        addDraft();
                    }
                }}
                onBlur={addDraft}
                className="mt-2 block w-full"
            />
            <InputError
                message={form.errors.technical_skills}
                className="mt-2"
            />
        </div>
    );
}

const today = () => new Date().toISOString().slice(0, 10);

export function PersonalFields({
    form,
    emailRequired = true,
    withName = true,
}: {
    form: BioFormProps;
    emailRequired?: boolean;
    withName?: boolean;
}) {
    return (
        <div className="space-y-4">
            {withName && (
                <Text
                    form={form}
                    name="full_name"
                    label="Full name"
                    autoComplete="name"
                    required
                />
            )}
            <Choice
                form={form}
                name="gender"
                label="Gender"
                options={['Male', 'Female']}
                required
            />
            <Text
                form={form}
                name="date_of_birth"
                label="Date of birth"
                type="date"
                max={today()}
                required
            />
            <Text
                form={form}
                name="phone"
                label="Phone number (WhatsApp)"
                type="tel"
                autoComplete="tel"
                required
            />
            <Text
                form={form}
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                required={emailRequired}
            />
            <Text
                form={form}
                name="address"
                label="Home address"
                autoComplete="street-address"
                required
            />
        </div>
    );
}

export function UnitFields({
    form,
    units = [],
}: {
    form: BioFormProps;
    units?: string[];
}) {
    return (
        <div className="space-y-4">
            <Field id="unit" label="Unit" error={form.errors.unit}>
                {units.length > 0 ? (
                    <select
                        id="unit"
                        value={form.data.unit}
                        required
                        onChange={(e) => form.set('unit', e.target.value)}
                        className={selectClass}
                    >
                        <option value="">Choose</option>
                        {units.map((unit) => (
                            <option key={unit} value={unit}>
                                {unit}
                            </option>
                        ))}
                    </select>
                ) : (
                    <TextInput
                        id="unit"
                        value={form.data.unit}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            form.set('unit', e.target.value)
                        }
                        required
                        className="mt-1 block w-full"
                    />
                )}
            </Field>
            <Text
                form={form}
                name="date_joined"
                label="Date joined the department"
                type="date"
                max={today()}
            />
        </div>
    );
}

export function FaithFields({
    form,
    certificateUrls,
    withCertificates = true,
}: {
    form: BioFormProps;
    certificateUrls?: { foundation: string | null; wofbi: string | null };
    withCertificates?: boolean;
}) {
    return (
        <div className="space-y-3">
            <Question form={form} name="born_again" label="Are you born again?">
                <Text
                    form={form}
                    name="born_again_on"
                    label="When did you give your life to Christ?"
                    type="date"
                    max={today()}
                />
            </Question>
            <Question form={form} name="baptized" label="Are you baptised?">
                <Text
                    form={form}
                    name="baptized_on"
                    label="When were you baptised?"
                    type="date"
                    max={today()}
                />
            </Question>
            <Question
                form={form}
                name="foundation_class_done"
                label="Have you finished Believer's Foundation class?"
            >
                <Text
                    form={form}
                    name="foundation_class_on"
                    label="When did you finish?"
                    type="date"
                    max={today()}
                />
                {withCertificates && (
                    <CertificateUpload
                        form={form}
                        certificate="foundation_certificate"
                        certificateUrl={certificateUrls?.foundation}
                    />
                )}
            </Question>
            <Question
                form={form}
                name="wofbi_done"
                label="Have you attended Word of Faith Bible Institute (WOFBI)?"
            >
                <WofbiLevels form={form} />
                {withCertificates && (
                    <CertificateUpload
                        form={form}
                        certificate="wofbi_certificate"
                        certificateUrl={certificateUrls?.wofbi}
                        label="Upload your latest WOFBI certificate (PDF or photo)"
                    />
                )}
            </Question>
        </div>
    );
}

export function ChurchFields({
    form,
    certificateUrls,
    units = [],
}: {
    form: BioFormProps;
    certificateUrls?: { foundation: string | null; wofbi: string | null };
    units?: string[];
}) {
    return (
        <div className="space-y-4">
            <UnitFields form={form} units={units} />
            <FaithFields form={form} certificateUrls={certificateUrls} />
        </div>
    );
}

export function EmergencyFields({ form }: { form: BioFormProps }) {
    return (
        <div className="space-y-4">
            <Text
                form={form}
                name="next_of_kin_name"
                label="Next of kin name"
                required
            />
            <Text
                form={form}
                name="next_of_kin_relationship"
                label="Relationship to you"
                required
            />
            <Text
                form={form}
                name="next_of_kin_phone"
                label="Next of kin phone number"
                type="tel"
                required
            />
        </div>
    );
}

export function MaritalStatusField({
    form,
    required = false,
}: {
    form: BioFormProps;
    required?: boolean;
}) {
    return (
        <Choice
            form={form}
            name="marital_status"
            label="Marital status"
            options={['Single', 'Married', 'Widowed', 'Divorced']}
            required={required}
        />
    );
}

export function ExtraFields({
    form,
    withMaritalStatus = true,
}: {
    form: BioFormProps;
    withMaritalStatus?: boolean;
}) {
    return (
        <div className="space-y-4">
            <Text form={form} name="occupation" label="Occupation" />
            <Question
                form={form}
                name="has_technical_experience"
                label="Any technical experience?"
            >
                <SkillsInput form={form} />
            </Question>
            {withMaritalStatus && <MaritalStatusField form={form} />}
        </div>
    );
}

export function GuarantorFields({
    form,
    church,
    required = false,
}: {
    form: BioFormProps;
    church?: string;
    required?: boolean;
}) {
    return (
        <div className="space-y-4">
            {church && (
                <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                    Your guarantor must be a member of {church}.
                </p>
            )}
            <Text
                form={form}
                name="guarantor_name"
                label="Guarantor's full name"
                required={required}
            />
            <Text
                form={form}
                name="guarantor_phone"
                label="Guarantor's phone number"
                type="tel"
                required={required}
            />
            <Text
                form={form}
                name="guarantor_address"
                label="Guarantor's home address"
                required={required}
            />
        </div>
    );
}

/** Starting values for the bio forms from an existing record. */
export function bioDataFrom(member: {
    full_name: string;
    gender: string | null;
    date_of_birth: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    unit: string | null;
    date_joined: string | null;
    foundation_class_done: boolean;
    wofbi_done: boolean;
    profile: {
        next_of_kin_name: string | null;
        next_of_kin_relationship: string | null;
        next_of_kin_phone: string | null;
        occupation: string | null;
        technical_skills: string[] | null;
        has_technical_experience: boolean | null;
        marital_status: string | null;
        born_again: boolean | null;
        born_again_on: string | null;
        baptized: boolean | null;
        baptized_on: string | null;
        foundation_class_on: string | null;
        wofbi_levels: string[] | null;
        guarantor_name: string | null;
        guarantor_phone: string | null;
        guarantor_address: string | null;
    } | null;
}): BioData {
    const skills = member.profile?.technical_skills ?? [];

    return {
        full_name: member.full_name,
        gender: member.gender ?? '',
        date_of_birth: member.date_of_birth ?? '',
        phone: member.phone ?? '+234',
        email: member.email ?? '',
        address: member.address ?? '',
        unit: member.unit ?? '',
        date_joined: member.date_joined ?? '',
        foundation_class_done: member.foundation_class_done,
        foundation_class_on: member.profile?.foundation_class_on ?? '',
        wofbi_done: member.wofbi_done,
        wofbi_levels: member.profile?.wofbi_levels ?? [],
        foundation_certificate: null,
        wofbi_certificate: null,
        born_again: member.profile?.born_again ?? null,
        born_again_on: member.profile?.born_again_on ?? '',
        baptized: member.profile?.baptized ?? null,
        baptized_on: member.profile?.baptized_on ?? '',
        next_of_kin_name: member.profile?.next_of_kin_name ?? '',
        next_of_kin_relationship:
            member.profile?.next_of_kin_relationship ?? '',
        next_of_kin_phone: member.profile?.next_of_kin_phone ?? '+234',
        occupation: member.profile?.occupation ?? '',
        has_technical_experience:
            member.profile?.has_technical_experience ??
            (skills.length > 0 ? true : null),
        technical_skills: skills,
        marital_status: member.profile?.marital_status ?? '',
        guarantor_name: member.profile?.guarantor_name ?? '',
        guarantor_phone: member.profile?.guarantor_phone ?? '',
        guarantor_address: member.profile?.guarantor_address ?? '',
    };
}
