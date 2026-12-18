import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MediaField, { MediaChoice } from '@/Components/MediaField';
import PasswordInput from '@/Components/PasswordInput';
import { heroOverlay } from '@/Components/Site/HeroBackdrop';
import PrimaryButton from '@/Components/PrimaryButton';
import SitePopup from '@/Components/Site/SitePopup';
import VerseToast from '@/Components/Site/VerseToast';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AdminLayout from '@/Layouts/AdminLayout';
import { HeroSettings, HomeContent, HomeSlide, IdCardDetails, JoinStep, PageProps, SitePopupData, VerseToastData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    BookOpenText,
    CalendarClock,
    Church,
    CreditCard,
    House,
    IdCard,
    LucideIcon,
    Mail,
    Megaphone,
    MessageCircle,
    Palette,
    ShieldCheck,
    UserCog,
} from 'lucide-react';
import {
    FormEventHandler,
    PropsWithChildren,
    ReactNode,
    useEffect,
    useState,
} from 'react';

type RecurringService = {
    key: string | null;
    title: string;
    day: number;
    opens: string;
    closes: string;
    ends: string;
};
type Person = { id: number; full_name: string };
type OfficeRow = {
    role: string;
    label: string;
    locked: boolean;
    church_wide: boolean;
    permissions: string[];
};
type MailSettings = {
    enabled: boolean;
    host: string;
    port: number;
    encryption: 'tls' | 'ssl' | 'none';
    username: string;
    from_address: string;
    from_name: string;
    reply_to: string;
    emails: Record<string, boolean>;
    email_labels: Record<string, string>;
    password_saved: boolean;
    configured: boolean;
};
type PaystackSettings = {
    public_key: string | null;
    configured: boolean;
    secret_hint: string | null;
    webhook_url: string;
};

const COLOR_LABELS = {
    primary_900: 'Deep red (sidebar, footer)',
    primary_700: 'Main red (buttons, links)',
    primary_500: 'Flame red (hover)',
    gold_500: 'Gold (accents)',
};


const DAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
];

type SectionId =
    | 'church'
    | 'idcard'
    | 'colours'
    | 'homepage'
    | 'popup'
    | 'verses'
    | 'services'
    | 'permissions'
    | 'admins'
    | 'whatsapp'
    | 'email'
    | 'payments';

/** The settings tabs, grouped the way the menu shows them. */
const GROUPS: {
    label: string;
    sections: { id: SectionId; label: string; icon: LucideIcon }[];
}[] = [
    {
        label: 'General',
        sections: [
            { id: 'church', label: 'Church details', icon: Church },
            { id: 'idcard', label: 'ID card', icon: IdCard },
            { id: 'colours', label: 'Colours', icon: Palette },
        ],
    },
    {
        label: 'Public website',
        sections: [
            { id: 'homepage', label: 'Homepage', icon: House },
            { id: 'popup', label: 'Visitor pop-up', icon: Megaphone },
            { id: 'verses', label: 'Bible verses', icon: BookOpenText },
        ],
    },
    {
        label: 'Church life',
        sections: [
            { id: 'services', label: 'Services', icon: CalendarClock },
        ],
    },
    {
        label: 'Access',
        sections: [
            { id: 'permissions', label: 'Permissions', icon: ShieldCheck },
            { id: 'admins', label: 'Admins', icon: UserCog },
        ],
    },
    {
        label: 'Messages and money',
        sections: [
            { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
            { id: 'email', label: 'Email', icon: Mail },
            { id: 'payments', label: 'Payment keys', icon: CreditCard },
        ],
    },
];

const SECTION_IDS = GROUPS.flatMap((group) =>
    group.sections.map((section) => section.id),
);

/** The tab named in the address, so a link can open one directly. */
function tabFromHash(): SectionId {
    const hash = window.location.hash.slice(1) as SectionId;

    return SECTION_IDS.includes(hash) ? hash : 'church';
}

const textareaClass =
    'mt-1 block w-full rounded-lg border-neutral-200 text-sm focus:border-primary-700 focus:ring-primary-700';

function Panel({
    id,
    icon: Icon,
    title,
    description,
    children,
}: PropsWithChildren<{
    id: string;
    icon: LucideIcon;
    title: string;
    description?: string;
}>) {
    return (
        <section
            id={id}
            aria-labelledby={`${id}-title`}
            className="overflow-hidden rounded-[1.75rem] bg-white shadow-soft ring-1 ring-neutral-200/70"
        >
            <header className="flex items-start gap-4 border-b border-neutral-200 p-5 sm:p-7">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-700 text-gold-300">
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                    <h2 id={`${id}-title`} className="text-2xl">
                        {title}
                    </h2>
                    {description && (
                        <p className="mt-1 text-sm text-neutral-600">
                            {description}
                        </p>
                    )}
                </div>
            </header>
            <div className="p-5 sm:p-7">{children}</div>
        </section>
    );
}

function SectionMenu({
    current,
    onSelect,
}: {
    current: SectionId;
    onSelect: (id: SectionId) => void;
}) {
    return (
        <nav aria-label="Settings sections">
            <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:block lg:space-y-5 lg:overflow-visible lg:pb-0">
                {GROUPS.map((group) => (
                    <li key={group.label} className="contents lg:block">
                        <p className="hidden px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600 lg:block">
                            {group.label}
                        </p>
                        <ul className="contents lg:mt-1.5 lg:block lg:space-y-0.5">
                            {group.sections.map((section) => {
                                const active = current === section.id;

                                return (
                                    <li key={section.id} className="shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => onSelect(section.id)}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            className={`group flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
                                                active
                                                    ? 'bg-charcoal-900 text-white'
                                                    : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:text-neutral-900 lg:bg-transparent lg:ring-0 lg:hover:bg-neutral-50'
                                            }`}
                                        >
                                            <span
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${
                                                    active
                                                        ? 'bg-gold-500 text-neutral-900'
                                                        : 'bg-neutral-50 text-neutral-600 group-hover:text-primary-700'
                                                }`}
                                            >
                                                <section.icon
                                                    size={15}
                                                    strokeWidth={1.75}
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            {section.label}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

function BrandingForm() {
    const { branding } = usePage<PageProps>().props;

    const form = useForm<{
        church_name: string;
        logo_light: File | null;
        logo_dark: File | null;
        reset_logos: boolean;
    }>({
        church_name: branding.church_name,
        logo_light: null,
        logo_dark: null,
        reset_logos: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.post(route('admin.settings.branding'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset('logo_light', 'logo_dark', 'reset_logos'),
        });
    };

    return (
        <Panel
            id="church"
            icon={Church}
            title="Church details"
        >
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="church_name" value="Church name" />
                    <TextInput
                        id="church_name"
                        value={form.data.church_name}
                        onChange={(e) =>
                            form.setData('church_name', e.target.value)
                        }
                        required
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.church_name}
                        className="mt-2"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="logo_light"
                            className="block text-sm font-medium"
                        >
                            Logo for white backgrounds
                        </label>
                        <div className="mt-2 flex h-24 items-center justify-center rounded-lg border border-neutral-200 bg-white p-2">
                            <img
                                src={branding.logo_light_url}
                                alt=""
                                className="max-h-full"
                            />
                        </div>
                        <input
                            id="logo_light"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) =>
                                form.setData(
                                    'logo_light',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                            className="mt-2 block w-full text-sm"
                        />
                        <InputError
                            message={form.errors.logo_light}
                            className="mt-2"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="logo_dark"
                            className="block text-sm font-medium"
                        >
                            Logo for dark backgrounds
                        </label>
                        <div className="mt-2 flex h-24 items-center justify-center rounded-lg bg-charcoal-900 p-2">
                            <img
                                src={branding.logo_dark_url}
                                alt=""
                                className="max-h-full"
                            />
                        </div>
                        <input
                            id="logo_dark"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) =>
                                form.setData(
                                    'logo_dark',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                            className="mt-2 block w-full text-sm"
                        />
                        <InputError
                            message={form.errors.logo_dark}
                            className="mt-2"
                        />
                    </div>
                </div>

                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.data.reset_logos}
                        onChange={(e) =>
                            form.setData('reset_logos', e.target.checked)
                        }
                        className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                    />
                    Go back to the original logos
                </label>

                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>
        </Panel>
    );
}

function IdCardForm({ card }: { card: IdCardDetails }) {
    const form = useForm<{
        church_name: string;
        tagline: string;
        branch: string;
        signature: File | null;
        remove_signature: boolean;
    }>({
        church_name: card.church_name,
        tagline: card.tagline ?? '',
        branch: card.branch ?? '',
        signature: null,
        remove_signature: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.post(route('admin.settings.id-card'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset('signature', 'remove_signature'),
        });
    };

    const texts = [
        {
            key: 'church_name',
            label: 'Church name',
            hint: 'The big name at the top of the card.',
            placeholder: 'Living Faith Church',
        },
        {
            key: 'tagline',
            label: 'Second line (optional)',
            hint: 'A smaller line under the name.',
            placeholder: 'A.K.A Winners Chapel',
        },
        {
            key: 'branch',
            label: 'Branch (optional)',
            hint: 'Shown in red under the name.',
            placeholder: 'Morogbo',
        },
    ] as const;

    return (
        <Panel
            id="idcard"
            icon={IdCard}
            title="ID card"
            description="What every member's printed ID card says about the church. Their name, position and department are filled in for each person."
        >
            <form onSubmit={submit} className="space-y-4">
                {texts.map((field) => (
                    <div key={field.key}>
                        <InputLabel
                            htmlFor={`id_card_${field.key}`}
                            value={field.label}
                        />
                        <TextInput
                            id={`id_card_${field.key}`}
                            value={form.data[field.key]}
                            onChange={(e) =>
                                form.setData(field.key, e.target.value)
                            }
                            placeholder={field.placeholder}
                            required={field.key === 'church_name'}
                            maxLength={100}
                            className="mt-1 block w-full"
                        />
                        <p className="mt-1 text-xs text-neutral-600">
                            {field.hint}
                        </p>
                        <InputError
                            message={form.errors[field.key]}
                            className="mt-2"
                        />
                    </div>
                ))}

                <div>
                    <label
                        htmlFor="id_card_signature"
                        className="block text-sm font-medium"
                    >
                        Signature on the back
                    </label>
                    <div className="mt-2 flex h-24 items-center justify-center rounded-lg border border-neutral-200 bg-white p-2">
                        {card.signature_url && !form.data.remove_signature ? (
                            <img
                                src={card.signature_url}
                                alt="Current signature"
                                className="max-h-full"
                            />
                        ) : (
                            <p className="text-sm text-neutral-600">
                                No signature yet
                            </p>
                        )}
                    </div>
                    <input
                        id="id_card_signature"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) =>
                            form.setData(
                                'signature',
                                e.target.files?.[0] ?? null,
                            )
                        }
                        className="mt-2 block w-full text-sm"
                    />
                    <p className="mt-1 text-xs text-neutral-600">
                        A PNG with a see-through background looks best. Sign
                        in dark ink on white paper and photograph it if you
                        don't have one.
                    </p>
                    <InputError
                        message={form.errors.signature}
                        className="mt-2"
                    />
                    {card.signature_url && (
                        <label className="mt-2 flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.data.remove_signature}
                                onChange={(e) =>
                                    form.setData(
                                        'remove_signature',
                                        e.target.checked,
                                    )
                                }
                                className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                            />
                            Remove the signature
                        </label>
                    )}
                </div>

                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>
        </Panel>
    );
}

function ColorsForm({
    colors,
    defaults,
}: {
    colors: Record<keyof typeof COLOR_LABELS, string>;
    defaults: Record<keyof typeof COLOR_LABELS, string>;
}) {
    const form = useForm(colors);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.colors'), { preserveScroll: true });
    };

    return (
        <Panel
            id="colours"
            icon={Palette}
            title="Colours"
            description="Colours that would make text hard to read are refused."
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    {(
                        Object.keys(COLOR_LABELS) as (keyof typeof COLOR_LABELS)[]
                    ).map((name) => (
                        <div key={name}>
                            <InputLabel
                                htmlFor={name}
                                value={COLOR_LABELS[name]}
                            />
                            <div className="mt-1 flex items-center gap-2">
                                <input
                                    id={name}
                                    type="color"
                                    value={form.data[name]}
                                    onChange={(e) =>
                                        form.setData(name, e.target.value)
                                    }
                                    className="h-10 w-14 cursor-pointer rounded-lg border border-neutral-200 bg-white p-1"
                                />
                                <span className="text-sm tabular-nums text-neutral-600">
                                    {form.data[name].toUpperCase()}
                                </span>
                            </div>
                            <InputError
                                message={form.errors[name]}
                                className="mt-2"
                            />
                        </div>
                    ))}
                </div>
                <div className="flex flex-wrap gap-3">
                    <PrimaryButton disabled={form.processing}>
                        Save
                    </PrimaryButton>
                    <SecondaryButton onClick={() => form.setData(defaults)}>
                        Use original colours
                    </SecondaryButton>
                </div>
            </form>
        </Panel>
    );
}

function ServicesForm({ services }: { services: RecurringService[] }) {
    const form = useForm<{ services: RecurringService[] }>({ services });
    const errors = form.errors as Record<string, string>;

    const change = (
        index: number,
        field: keyof RecurringService,
        value: string | number,
    ) =>
        form.setData(
            'services',
            form.data.services.map((service, position) =>
                position === index ? { ...service, [field]: value } : service,
            ),
        );

    const add = () =>
        form.setData('services', [
            ...form.data.services,
            {
                key: null,
                title: '',
                day: 0,
                opens: '09:00',
                closes: '11:00',
                ends: '11:00',
            },
        ]);

    const remove = (index: number) =>
        form.setData(
            'services',
            form.data.services.filter((_, position) => position !== index),
        );

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.services'), { preserveScroll: true });
    };

    return (
        <Panel
            id="services"
            icon={CalendarClock}
            title="Recurring services"
            description="Add as many as you hold each week. Saving also updates upcoming services nobody has checked in to, and removes those for any service you delete here."
        >
            <form onSubmit={submit} className="space-y-4">
                {form.data.services.length === 0 && (
                    <p className="text-sm text-neutral-600">
                        No recurring services.
                    </p>
                )}

                {form.data.services.map((service, index) => (
                    <fieldset
                        key={service.key ?? `new-${index}`}
                        className="grid gap-3 rounded-lg bg-neutral-50 p-3 sm:grid-cols-2"
                    >
                        <legend className="sr-only">
                            Service {index + 1}
                        </legend>
                        <div>
                            <InputLabel
                                htmlFor={`service-${index}-title`}
                                value="Name"
                            />
                            <TextInput
                                id={`service-${index}-title`}
                                value={service.title}
                                placeholder="For example First Service"
                                onChange={(e) =>
                                    change(index, 'title', e.target.value)
                                }
                                required
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={errors[`services.${index}.title`]}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor={`service-${index}-day`}
                                value="Day"
                            />
                            <select
                                id={`service-${index}-day`}
                                value={service.day}
                                onChange={(e) =>
                                    change(index, 'day', Number(e.target.value))
                                }
                                className={textareaClass}
                            >
                                {DAYS.map((day, number) => (
                                    <option key={day} value={number}>
                                        {day}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <InputLabel
                                htmlFor={`service-${index}-opens`}
                                value="Attendance opens"
                            />
                            <TextInput
                                id={`service-${index}-opens`}
                                type="time"
                                value={service.opens}
                                onChange={(e) =>
                                    change(index, 'opens', e.target.value)
                                }
                                required
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={errors[`services.${index}.opens`]}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor={`service-${index}-closes`}
                                value="Attendance closes"
                            />
                            <TextInput
                                id={`service-${index}-closes`}
                                type="time"
                                value={service.closes}
                                onChange={(e) =>
                                    change(index, 'closes', e.target.value)
                                }
                                required
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={errors[`services.${index}.closes`]}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor={`service-${index}-ends`}
                                value="Service ends (clock-out opens)"
                            />
                            <TextInput
                                id={`service-${index}-ends`}
                                type="time"
                                value={service.ends}
                                onChange={(e) =>
                                    change(index, 'ends', e.target.value)
                                }
                                required
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={errors[`services.${index}.ends`]}
                                className="mt-2"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="text-sm text-danger underline focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                            >
                                Remove this service
                            </button>
                        </div>
                    </fieldset>
                ))}

                <div className="flex flex-wrap gap-3">
                    <SecondaryButton onClick={add}>Add a service</SecondaryButton>
                    <PrimaryButton disabled={form.processing}>
                        Save
                    </PrimaryButton>
                </div>
            </form>
        </Panel>
    );
}

type SlideForm = Omit<HomeSlide, 'id' | 'image'> & {
    id: string | null;
    preview: string | null;
    image: File | null;
    image_media: number | null;
};

/** An extra welcome picture: one already saved (`keep`) or a new choice. */
type WelcomePictureForm = {
    keep: string | null;
    preview: string | null;
    image: File | null;
    image_media: number | null;
};

const MORE_WELCOME_IMAGES = 5;

type JoinStepForm = Omit<JoinStep, 'image'> & {
    preview: string;
    image: File | null;
    image_media: number | null;
};

function HomepageForm({ home }: { home: HomeContent }) {
    const [previews, setPreviews] = useState<Record<string, string>>({});

    const form = useForm<{
        hero: HeroSettings;
        slides: SlideForm[];
        welcome: Omit<
            HomeContent['welcome'],
            'image' | 'small_image' | 'more_images' | 'pictures'
        > & {
            image: File | null;
            image_media: number | null;
            small_image: File | null;
            small_image_media: number | null;
            remove_image: boolean;
            remove_small_image: boolean;
            more_images: WelcomePictureForm[];
        };
        units: Omit<HomeContent['units'], 'image'> & {
            image: File | null;
            image_media: number | null;
            remove_image: boolean;
        };
        join: Omit<HomeContent['join'], 'steps'> & { steps: JoinStepForm[] };
    }>({
        hero: home.hero,
        slides: home.slides.map((slide) => ({
            ...slide,
            preview: slide.image,
            image: null,
            image_media: null,
        })),
        welcome: {
            ...home.welcome,
            image: null,
            image_media: null,
            small_image: null,
            small_image_media: null,
            remove_image: false,
            remove_small_image: false,
            more_images: home.welcome.more_images.map((url) => ({
                keep: url,
                preview: url,
                image: null,
                image_media: null,
            })),
        },
        units: {
            ...home.units,
            image: null,
            image_media: null,
            remove_image: false,
        },
        join: {
            ...home.join,
            steps: home.join.steps.map((step) => ({
                ...step,
                preview: step.image,
                image: null,
                image_media: null,
            })),
        },
    });

    const errors = form.errors as Record<string, string>;

    const changeSlide = (
        index: number,
        field: keyof SlideForm,
        value: string | File | null,
    ) =>
        form.setData(
            'slides',
            form.data.slides.map((slide, position) =>
                position === index ? { ...slide, [field]: value } : slide,
            ),
        );

    const pickSlide = (index: number, choice: MediaChoice) =>
        form.setData(
            'slides',
            form.data.slides.map((slide, position) =>
                position === index
                    ? {
                          ...slide,
                          image: choice.file,
                          image_media: choice.mediaId,
                          preview: choice.preview,
                      }
                    : slide,
            ),
        );

    const changeWelcome = (
        field: keyof typeof form.data.welcome,
        value: string | number | File | null,
    ) => form.setData('welcome', { ...form.data.welcome, [field]: value });

    const pickWelcome = (
        field: 'image' | 'small_image',
        choice: MediaChoice,
    ) => {
        form.setData('welcome', {
            ...form.data.welcome,
            [field]: choice.file,
            [`${field}_media`]: choice.mediaId,
            [`remove_${field}`]: false,
        });
        setPreviews({ ...previews, [field]: choice.preview ?? '' });
    };

    /** Clears the welcome picture so the built-in one is used again on saving. */
    const removeWelcome = (field: 'image' | 'small_image') => {
        form.setData('welcome', {
            ...form.data.welcome,
            [field]: null,
            [`${field}_media`]: null,
            [`remove_${field}`]: true,
        });
        setPreviews({ ...previews, [field]: '' });
    };

    const changeWelcomePictures = (more_images: WelcomePictureForm[]) =>
        form.setData('welcome', { ...form.data.welcome, more_images });

    const pickWelcomePicture = (index: number, choice: MediaChoice) =>
        changeWelcomePictures(
            form.data.welcome.more_images.map((picture, position) =>
                position === index
                    ? {
                          keep: null,
                          preview: choice.preview,
                          image: choice.file,
                          image_media: choice.mediaId,
                      }
                    : picture,
            ),
        );

    const changeHero = (changes: Partial<HeroSettings>) =>
        form.setData('hero', { ...form.data.hero, ...changes });

    const changeUnits = (changes: Partial<typeof form.data.units>) =>
        form.setData('units', { ...form.data.units, ...changes });

    const unitsPreview = form.data.units.remove_image
        ? null
        : (previews.units_image ?? home.units.image);

    const changeJoin = (
        field: 'eyebrow' | 'title' | 'accent' | 'text',
        value: string,
    ) => form.setData('join', { ...form.data.join, [field]: value });

    const changeStep = (index: number, changes: Partial<JoinStepForm>) =>
        form.setData('join', {
            ...form.data.join,
            steps: form.data.join.steps.map((step, position) =>
                position === index ? { ...step, ...changes } : step,
            ),
        });

    const addSlide = () =>
        form.setData('slides', [
            ...form.data.slides,
            {
                id: null,
                preview: null,
                image: null,
                image_media: null,
                label: '',
                title: '',
                accent: '',
                text: '',
            },
        ]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.transform((data) => ({
            ...data,
            welcome: {
                ...data.welcome,
                more_images: data.welcome.more_images.map(
                    ({ preview, ...picture }) => {
                        void preview;

                        return picture;
                    },
                ),
            },
            slides: data.slides.map(({ preview, ...slide }) => {
                void preview;

                return slide;
            }),
            join: {
                ...data.join,
                steps: data.join.steps.map(({ preview, ...step }) => {
                    void preview;

                    return step;
                }),
            },
        }));

        form.post(route('admin.settings.home'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setPreviews({}),
        });
    };

    const text = (
        id: string,
        label: string,
        value: string,
        onChange: (value: string) => void,
        error?: string,
    ) => (
        <div>
            <InputLabel htmlFor={id} value={label} />
            <TextInput
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 block w-full"
            />
            <InputError message={error} className="mt-2" />
        </div>
    );

    return (
        <Panel
            id="homepage"
            icon={House}
            title="Homepage"
            description="Change the hero size and shade, the slider, the welcome section, the units section and the join the team section. The Next event and Latest news card fills in by itself from your posts."
        >
            <form onSubmit={submit} className="space-y-6">
                <section>
                    <h3 className="font-sans text-sm font-semibold">
                        Hero slider
                    </h3>
                    <div className="mt-2 space-y-4">
                        {form.data.slides.map((slide, index) => (
                            <fieldset
                                key={slide.id ?? `new-${index}`}
                                className="grid gap-3 rounded-lg bg-neutral-50 p-3 sm:grid-cols-2"
                            >
                                <legend className="sr-only">
                                    Slide {index + 1}
                                </legend>
                                <MediaField
                                    id={`slide-${index}-image`}
                                    label={`Slide ${index + 1} picture`}
                                    preview={slide.preview}
                                    onChange={(choice) =>
                                        pickSlide(index, choice)
                                    }
                                    error={
                                        errors[`slides.${index}.image`] ??
                                        errors[`slides.${index}.image_media`]
                                    }
                                />
                                <div className="space-y-3">
                                    {text(
                                        `slide-${index}-label`,
                                        'Small label',
                                        slide.label,
                                        (value) =>
                                            changeSlide(index, 'label', value),
                                        errors[`slides.${index}.label`],
                                    )}
                                    {text(
                                        `slide-${index}-title`,
                                        'Headline',
                                        slide.title,
                                        (value) =>
                                            changeSlide(index, 'title', value),
                                        errors[`slides.${index}.title`],
                                    )}
                                    {text(
                                        `slide-${index}-accent`,
                                        'Gold italic line',
                                        slide.accent,
                                        (value) =>
                                            changeSlide(index, 'accent', value),
                                        errors[`slides.${index}.accent`],
                                    )}
                                </div>
                                <div className="sm:col-span-2">
                                    {text(
                                        `slide-${index}-text`,
                                        'Sentence under the headline',
                                        slide.text,
                                        (value) =>
                                            changeSlide(index, 'text', value),
                                        errors[`slides.${index}.text`],
                                    )}
                                </div>
                                {form.data.slides.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            form.setData(
                                                'slides',
                                                form.data.slides.filter(
                                                    (_, position) =>
                                                        position !== index,
                                                ),
                                            )
                                        }
                                        className="justify-self-start text-sm text-danger underline focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                                    >
                                        Remove this slide
                                    </button>
                                )}
                            </fieldset>
                        ))}
                    </div>
                    {form.data.slides.length < 6 && (
                        <SecondaryButton onClick={addSlide} className="mt-3">
                            Add a slide
                        </SecondaryButton>
                    )}
                </section>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">
                        Hero size, text and overlay
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="hero-width" value="Width" />
                            <select
                                id="hero-width"
                                value={form.data.hero.width}
                                onChange={(e) =>
                                    changeHero({
                                        width: e.target.value as HeroSettings['width'],
                                    })
                                }
                                className={textareaClass}
                            >
                                <option value="full">Full width, edge to edge</option>
                                <option value="wide">Wide, with a small margin</option>
                                <option value="standard">Same width as the page</option>
                            </select>
                            <InputError message={errors['hero.width']} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel htmlFor="hero-height" value="Height" />
                            <select
                                id="hero-height"
                                value={form.data.hero.height}
                                onChange={(e) =>
                                    changeHero({
                                        height: e.target.value as HeroSettings['height'],
                                    })
                                }
                                className={textareaClass}
                            >
                                <option value="photo">Fit the photos (shows them whole)</option>
                                <option value="screen">Fill the screen</option>
                                <option value="custom">Choose a height</option>
                            </select>
                            <InputError message={errors['hero.height']} className="mt-2" />
                        </div>
                        {form.data.hero.height === 'custom' && (
                            <div className="sm:col-span-2">
                                <InputLabel
                                    htmlFor="hero-custom-height"
                                    value={`Height: ${form.data.hero.custom_height}px`}
                                />
                                <input
                                    id="hero-custom-height"
                                    type="range"
                                    min={360}
                                    max={1200}
                                    step={20}
                                    value={form.data.hero.custom_height}
                                    onChange={(e) =>
                                        changeHero({
                                            custom_height: Number(e.target.value),
                                        })
                                    }
                                    className="mt-2 block w-full accent-primary-700"
                                />
                                <InputError message={errors['hero.custom_height']} className="mt-2" />
                            </div>
                        )}
                        <div>
                            <InputLabel htmlFor="hero-overlay-color" value="Overlay colour" />
                            <div className="mt-1 flex items-center gap-3">
                                <input
                                    id="hero-overlay-color"
                                    type="color"
                                    value={form.data.hero.overlay_color}
                                    onChange={(e) =>
                                        changeHero({
                                            overlay_color: e.target.value.toUpperCase(),
                                        })
                                    }
                                    className="h-10 w-14 cursor-pointer rounded-lg border border-neutral-200"
                                />
                                <span className="font-mono text-sm text-neutral-600">
                                    {form.data.hero.overlay_color}
                                </span>
                            </div>
                            <InputError message={errors['hero.overlay_color']} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor="hero-overlay-opacity"
                                value={`Overlay opacity: ${form.data.hero.overlay_opacity}%`}
                            />
                            <input
                                id="hero-overlay-opacity"
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                value={form.data.hero.overlay_opacity}
                                onChange={(e) =>
                                    changeHero({
                                        overlay_opacity: Number(e.target.value),
                                    })
                                }
                                className="mt-2 block w-full accent-primary-700"
                            />
                            <p className="mt-1 text-xs text-neutral-600">
                                0% shows the photos as they are; 100% covers
                                them completely. It also shades the banners on
                                the other pages.
                            </p>
                            {form.data.hero.overlay_opacity < 40 && (
                                <p className="mt-1 text-xs text-warning">
                                    The words may be hard to read on a bright
                                    photo. Check the preview below.
                                </p>
                            )}
                            <InputError message={errors['hero.overlay_opacity']} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor="hero-title-size"
                                value={`Headline size: ${form.data.hero.title_size}px`}
                            />
                            <input
                                id="hero-title-size"
                                type="range"
                                min={40}
                                max={104}
                                step={4}
                                value={form.data.hero.title_size}
                                onChange={(e) =>
                                    changeHero({
                                        title_size: Number(e.target.value),
                                    })
                                }
                                className="mt-2 block w-full accent-primary-700"
                            />
                            <p className="mt-1 text-xs text-neutral-600">
                                The size on computers. Phones and tablets get a
                                smaller size that fits their screen.
                            </p>
                            <InputError message={errors['hero.title_size']} className="mt-2" />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor="hero-text-size"
                                value={`Sentence size: ${form.data.hero.text_size}px`}
                            />
                            <input
                                id="hero-text-size"
                                type="range"
                                min={14}
                                max={28}
                                step={1}
                                value={form.data.hero.text_size}
                                onChange={(e) =>
                                    changeHero({
                                        text_size: Number(e.target.value),
                                    })
                                }
                                className="mt-2 block w-full accent-primary-700"
                            />
                            <p className="mt-1 text-xs text-neutral-600">
                                The sentence under the headline.
                            </p>
                            <InputError message={errors['hero.text_size']} className="mt-2" />
                        </div>
                    </div>
                    <p className="text-xs text-neutral-600">
                        On phones the hero always fills the screen, so the
                        sides of wide photos are trimmed there.
                    </p>

                    <div
                        aria-hidden="true"
                        className="relative flex aspect-[3/2] max-h-72 w-full items-end overflow-hidden rounded-lg bg-charcoal-900 p-5 text-white"
                    >
                        {form.data.slides[0]?.preview && (
                            <img
                                src={form.data.slides[0].preview}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                        )}
                        <div
                            className="absolute inset-0"
                            style={{
                                backgroundImage: heroOverlay(
                                    form.data.hero.overlay_color,
                                    form.data.hero.overlay_opacity,
                                ),
                            }}
                        />
                        <div className="relative">
                            <p
                                className="font-serif font-bold leading-tight"
                                style={{
                                    fontSize: form.data.hero.title_size * 0.4,
                                }}
                            >
                                {form.data.slides[0]?.title}{' '}
                                <em className="text-gold-300">
                                    {form.data.slides[0]?.accent}
                                </em>
                            </p>
                            <p
                                className="mt-2 max-w-md text-white/80"
                                style={{
                                    fontSize: form.data.hero.text_size * 0.7,
                                }}
                            >
                                {form.data.slides[0]?.text}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">
                        Welcome section
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <MediaField
                            id="welcome-image"
                            label="Welcome picture"
                            preview={previews.image ?? home.welcome.image}
                            onChange={(choice) => pickWelcome('image', choice)}
                            onRemove={() => removeWelcome('image')}
                            removeLabel="Use the default"
                            emptyText="The built-in picture will be used"
                            error={errors['welcome.image']}
                        />
                        <MediaField
                            id="welcome-small-image"
                            label="Small picture (used on the news page banners)"
                            preview={
                                previews.small_image ??
                                home.welcome.small_image
                            }
                            onChange={(choice) =>
                                pickWelcome('small_image', choice)
                            }
                            onRemove={() => removeWelcome('small_image')}
                            removeLabel="Use the default"
                            emptyText="The built-in picture will be used"
                            error={errors['welcome.small_image']}
                        />
                    </div>
                    <div>
                        <p className="text-sm font-medium">Slider pictures</p>
                        <p className="mt-1 text-xs text-neutral-600">
                            The welcome picture slides through these. Until you
                            add some, it uses the hero slider pictures.
                        </p>
                        {form.data.welcome.more_images.length > 0 && (
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {form.data.welcome.more_images.map(
                                    (picture, index) => (
                                        <div
                                            key={picture.keep ?? `new-${index}`}
                                            className="space-y-2 rounded-lg bg-neutral-50 p-3"
                                        >
                                            <MediaField
                                                id={`welcome-more-${index}`}
                                                label={`Slider picture ${index + 1}`}
                                                preview={picture.preview}
                                                onChange={(choice) =>
                                                    pickWelcomePicture(
                                                        index,
                                                        choice,
                                                    )
                                                }
                                                error={
                                                    errors[
                                                        `welcome.more_images.${index}.image`
                                                    ] ??
                                                    errors[
                                                        `welcome.more_images.${index}.image_media`
                                                    ]
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    changeWelcomePictures(
                                                        form.data.welcome.more_images.filter(
                                                            (_, position) =>
                                                                position !==
                                                                index,
                                                        ),
                                                    )
                                                }
                                                className="text-sm text-danger underline focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                                            >
                                                Remove this picture
                                            </button>
                                        </div>
                                    ),
                                )}
                            </div>
                        )}
                        <InputError
                            message={errors['welcome.more_images']}
                            className="mt-2"
                        />
                        {form.data.welcome.more_images.length <
                            MORE_WELCOME_IMAGES && (
                            <SecondaryButton
                                onClick={() =>
                                    changeWelcomePictures([
                                        ...form.data.welcome.more_images,
                                        {
                                            keep: null,
                                            preview: null,
                                            image: null,
                                            image_media: null,
                                        },
                                    ])
                                }
                                className="mt-3"
                            >
                                Add a slider picture
                            </SecondaryButton>
                        )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-3">
                            <div>
                                <InputLabel
                                    htmlFor="welcome-overlay-color"
                                    value="Picture overlay colour"
                                />
                                <div className="mt-1 flex items-center gap-3">
                                    <input
                                        id="welcome-overlay-color"
                                        type="color"
                                        value={form.data.welcome.overlay_color}
                                        onChange={(e) =>
                                            changeWelcome(
                                                'overlay_color',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        className="h-10 w-14 cursor-pointer rounded-lg border border-neutral-200"
                                    />
                                    <span className="font-mono text-sm text-neutral-600">
                                        {form.data.welcome.overlay_color}
                                    </span>
                                </div>
                                <InputError
                                    message={errors['welcome.overlay_color']}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="welcome-overlay-opacity"
                                    value={`Picture overlay opacity: ${form.data.welcome.overlay_opacity}%`}
                                />
                                <input
                                    id="welcome-overlay-opacity"
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={5}
                                    value={form.data.welcome.overlay_opacity}
                                    onChange={(e) =>
                                        changeWelcome(
                                            'overlay_opacity',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="mt-2 block w-full accent-primary-700"
                                />
                                <p className="mt-1 text-xs text-neutral-600">
                                    0% shows the picture as it is; 100% covers
                                    it completely.
                                </p>
                                <InputError
                                    message={errors['welcome.overlay_opacity']}
                                    className="mt-2"
                                />
                            </div>
                        </div>
                        <div
                            aria-hidden="true"
                            className="relative h-44 overflow-hidden rounded-lg bg-charcoal-900"
                        >
                            <img
                                src={previews.image || home.welcome.image}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover object-[50%_28%]"
                            />
                            <div
                                className="absolute inset-0"
                                style={{
                                    backgroundColor:
                                        form.data.welcome.overlay_color,
                                    opacity:
                                        form.data.welcome.overlay_opacity / 100,
                                }}
                            />
                            <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-900">
                                Behind every service
                            </span>
                        </div>
                    </div>
                    {text(
                        'welcome-eyebrow',
                        'Small label',
                        form.data.welcome.eyebrow,
                        (value) => changeWelcome('eyebrow', value),
                        errors['welcome.eyebrow'],
                    )}
                    {text(
                        'welcome-title',
                        'Heading',
                        form.data.welcome.title,
                        (value) => changeWelcome('title', value),
                        errors['welcome.title'],
                    )}
                    {text(
                        'welcome-accent',
                        'Red italic word',
                        form.data.welcome.accent,
                        (value) => changeWelcome('accent', value),
                        errors['welcome.accent'],
                    )}
                    <div>
                        <InputLabel htmlFor="welcome-text" value="Paragraph" />
                        <textarea
                            id="welcome-text"
                            rows={4}
                            value={form.data.welcome.text}
                            onChange={(e) =>
                                changeWelcome('text', e.target.value)
                            }
                            className={textareaClass}
                        />
                        <InputError
                            message={errors['welcome.text']}
                            className="mt-2"
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {text(
                            'welcome-button-label',
                            'Button text',
                            form.data.welcome.button_label,
                            (value) => changeWelcome('button_label', value),
                            errors['welcome.button_label'],
                        )}
                        {text(
                            'welcome-button-link',
                            'Button link (https://... or /page)',
                            form.data.welcome.button_link,
                            (value) => changeWelcome('button_link', value),
                            errors['welcome.button_link'],
                        )}
                    </div>
                </section>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">
                        Units section ("Behind every service")
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <MediaField
                                id="units-image"
                                label="Background picture (optional)"
                                preview={unitsPreview}
                                onChange={(choice) => {
                                    changeUnits({
                                        image: choice.file,
                                        image_media: choice.mediaId,
                                        remove_image: false,
                                    });
                                    setPreviews({
                                        ...previews,
                                        units_image: choice.preview ?? '',
                                    });
                                }}
                                onRemove={() =>
                                    changeUnits({
                                        image: null,
                                        image_media: null,
                                        remove_image: true,
                                    })
                                }
                                emptyText="No background picture"
                                error={errors['units.image']}
                            />
                        </div>
                        <div className="space-y-3">
                            <div>
                                <InputLabel
                                    htmlFor="units-overlay-color"
                                    value="Overlay colour"
                                />
                                <div className="mt-1 flex items-center gap-3">
                                    <input
                                        id="units-overlay-color"
                                        type="color"
                                        value={form.data.units.overlay_color}
                                        onChange={(e) =>
                                            changeUnits({
                                                overlay_color:
                                                    e.target.value.toUpperCase(),
                                            })
                                        }
                                        className="h-10 w-14 cursor-pointer rounded-lg border border-neutral-200"
                                    />
                                    <span className="font-mono text-sm text-neutral-600">
                                        {form.data.units.overlay_color}
                                    </span>
                                </div>
                                <InputError
                                    message={errors['units.overlay_color']}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="units-overlay-opacity"
                                    value={`Overlay opacity: ${form.data.units.overlay_opacity}%`}
                                />
                                <input
                                    id="units-overlay-opacity"
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={5}
                                    value={form.data.units.overlay_opacity}
                                    onChange={(e) =>
                                        changeUnits({
                                            overlay_opacity: Number(
                                                e.target.value,
                                            ),
                                        })
                                    }
                                    className="mt-2 block w-full accent-primary-700"
                                />
                                <p className="mt-1 text-xs text-neutral-600">
                                    0% shows the picture as it is; 100% covers
                                    it completely.
                                </p>
                                {unitsPreview &&
                                    form.data.units.overlay_opacity < 40 && (
                                        <p className="mt-1 text-xs text-warning">
                                            The text may be hard to read on a
                                            busy picture. Check the preview
                                            below.
                                        </p>
                                    )}
                                <InputError
                                    message={errors['units.overlay_opacity']}
                                    className="mt-2"
                                />
                            </div>
                        </div>
                    </div>

                    <div
                        aria-hidden="true"
                        className="relative overflow-hidden rounded-lg px-5 py-6 text-white"
                        style={{
                            backgroundColor: form.data.units.overlay_color,
                        }}
                    >
                        {unitsPreview && (
                            <>
                                <img
                                    src={unitsPreview}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-cover"
                                />
                                <div
                                    className="absolute inset-0"
                                    style={{
                                        backgroundColor:
                                            form.data.units.overlay_color,
                                        opacity:
                                            form.data.units.overlay_opacity /
                                            100,
                                    }}
                                />
                            </>
                        )}
                        <div className="relative">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                                {form.data.units.eyebrow}
                            </p>
                            <p className="mt-1 font-serif text-2xl">
                                {form.data.units.title}{' '}
                                <em className="text-gold-300">
                                    {form.data.units.accent}
                                </em>
                            </p>
                            <p className="mt-2 text-sm text-silver-300">
                                {form.data.units.text}
                            </p>
                        </div>
                    </div>

                    {text(
                        'units-eyebrow',
                        'Small label',
                        form.data.units.eyebrow,
                        (value) => changeUnits({ eyebrow: value }),
                        errors['units.eyebrow'],
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                        {text(
                            'units-title',
                            'Heading',
                            form.data.units.title,
                            (value) => changeUnits({ title: value }),
                            errors['units.title'],
                        )}
                        {text(
                            'units-accent',
                            'Gold italic words',
                            form.data.units.accent,
                            (value) => changeUnits({ accent: value }),
                            errors['units.accent'],
                        )}
                    </div>
                    {text(
                        'units-text',
                        'Sentence under the heading',
                        form.data.units.text,
                        (value) => changeUnits({ text: value }),
                        errors['units.text'],
                    )}
                </section>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">
                        Join the team section
                    </h3>
                    {text(
                        'join-eyebrow',
                        'Small label',
                        form.data.join.eyebrow,
                        (value) => changeJoin('eyebrow', value),
                        errors['join.eyebrow'],
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                        {text(
                            'join-title',
                            'Heading',
                            form.data.join.title,
                            (value) => changeJoin('title', value),
                            errors['join.title'],
                        )}
                        {text(
                            'join-accent',
                            'Red italic words',
                            form.data.join.accent,
                            (value) => changeJoin('accent', value),
                            errors['join.accent'],
                        )}
                    </div>
                    {text(
                        'join-text',
                        'Sentence under the heading',
                        form.data.join.text,
                        (value) => changeJoin('text', value),
                        errors['join.text'],
                    )}
                    {form.data.join.steps.map((step, index) => (
                        <fieldset
                            key={index}
                            className="rounded-lg bg-neutral-50 p-3"
                        >
                            <legend className="sr-only">
                                Step {index + 1}
                            </legend>
                            <div className="space-y-3">
                                {text(
                                    `join-step-${index}-title`,
                                    'Step title',
                                    step.title,
                                    (value) =>
                                        changeStep(index, { title: value }),
                                    errors[`join.steps.${index}.title`],
                                )}
                                {text(
                                    `join-step-${index}-text`,
                                    'Step sentence',
                                    step.text,
                                    (value) =>
                                        changeStep(index, { text: value }),
                                    errors[`join.steps.${index}.text`],
                                )}
                            </div>
                        </fieldset>
                    ))}
                </section>

                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>
        </Panel>
    );
}

function VerseToastForm({ toast }: { toast: VerseToastData }) {
    const [preview, setPreview] = useState(0);

    const form = useForm({
        enabled: toast.enabled,
        position: toast.position,
        first_delay: String(toast.first_delay),
        interval: String(toast.interval),
        duration: String(toast.duration),
        verses: toast.verses
            .map((verse) => `${verse.reference} | ${verse.text}`)
            .join('\n'),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.verses'), { preserveScroll: true });
    };

    const numbers = [
        ['first_delay', 'First verse after (seconds)'],
        ['interval', 'Next verse every (seconds)'],
        ['duration', 'Stays on screen (seconds)'],
    ] as const;

    return (
        <Panel
            id="verses"
            icon={BookOpenText}
            title="Bible verse toast"
            description="Random verses that slide in on the public website and member pages. Visitors can close them."
        >
            <form onSubmit={submit} className="space-y-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={form.data.enabled}
                        onChange={(e) =>
                            form.setData('enabled', e.target.checked)
                        }
                        className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                    />
                    Show verses
                </label>

                <div>
                    <InputLabel htmlFor="verse_position" value="Where it appears" />
                    <select
                        id="verse_position"
                        value={form.data.position}
                        onChange={(e) =>
                            form.setData('position', e.target.value)
                        }
                        className={textareaClass}
                    >
                        <option value="top-left">Top left</option>
                        <option value="top-center">Top centre</option>
                        <option value="top-right">Top right</option>
                        <option value="bottom-left">Bottom left</option>
                        <option value="bottom-center">Bottom centre</option>
                        <option value="bottom-right">Bottom right</option>
                        <option value="random">A different corner each time</option>
                    </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {numbers.map(([name, label]) => (
                        <div key={name}>
                            <InputLabel htmlFor={name} value={label} />
                            <TextInput
                                id={name}
                                type="number"
                                value={form.data[name]}
                                onChange={(e) =>
                                    form.setData(name, e.target.value)
                                }
                                required
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={form.errors[name]}
                                className="mt-2"
                            />
                        </div>
                    ))}
                </div>

                <div>
                    <InputLabel
                        htmlFor="verses"
                        value="Verses, one per line: Reference | Verse text"
                    />
                    <textarea
                        id="verses"
                        rows={10}
                        value={form.data.verses}
                        onChange={(e) =>
                            form.setData('verses', e.target.value)
                        }
                        className={textareaClass}
                    />
                    <InputError message={form.errors.verses} className="mt-2" />
                </div>

                <div className="flex flex-wrap gap-3">
                    <PrimaryButton disabled={form.processing}>
                        Save
                    </PrimaryButton>
                    <SecondaryButton onClick={() => setPreview(preview + 1)}>
                        Preview
                    </SecondaryButton>
                </div>
            </form>

            {preview > 0 && (
                <VerseToast
                    key={preview}
                    preview
                    toast={{ ...toast, position: form.data.position }}
                />
            )}
        </Panel>
    );
}

function PopupForm({ popup }: { popup: SitePopupData }) {
    const form = useForm<{
        enabled: boolean;
        image: File | null;
        image_media: number | null;
        link: string;
        alt: string;
        frequency: string;
        max_views: string;
        transition: string;
        delay: string;
        reset_views: boolean;
        reset_image: boolean;
    }>({
        enabled: popup.enabled,
        image: null,
        image_media: null,
        link: popup.link ?? '',
        alt: popup.alt,
        frequency: popup.frequency,
        max_views: popup.max_views ? String(popup.max_views) : '',
        transition: popup.transition,
        delay: String(popup.delay),
        reset_views: false,
        reset_image: false,
    });

    const [previewing, setPreviewing] = useState(0);
    const [chosen, setChosen] = useState<string | null>(null);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.post(route('admin.settings.popup'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset('image', 'image_media', 'reset_views', 'reset_image');
                setChosen(null);
            },
        });
    };

    return (
        <Panel
            id="popup"
            icon={Megaphone}
            title="Visitor pop-up"
            description="Shown over the public website. Visitors can always close it."
        >
            <form onSubmit={submit} className="space-y-4">
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={form.data.enabled}
                        onChange={(e) =>
                            form.setData('enabled', e.target.checked)
                        }
                        className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                    />
                    Show the pop-up
                </label>

                <MediaField
                    id="popup_image"
                    label="Image"
                    preview={chosen ?? popup.image_url}
                    previewClassName="h-44 w-full"
                    contain
                    onChange={(choice) => {
                        form.setData({
                            ...form.data,
                            image: choice.file,
                            image_media: choice.mediaId,
                            reset_image: false,
                        });
                        setChosen(choice.preview);
                    }}
                    onRemove={() => {
                        form.setData({
                            ...form.data,
                            image: null,
                            image_media: null,
                            reset_image: true,
                        });
                        setChosen('');
                    }}
                    removeLabel="Use the original image"
                    emptyText="The original Covenant Greetings image will be used"
                    error={form.errors.image}
                />

                <div>
                    <InputLabel
                        htmlFor="popup_alt"
                        value="Image description (read aloud by screen readers)"
                    />
                    <TextInput
                        id="popup_alt"
                        value={form.data.alt}
                        onChange={(e) => form.setData('alt', e.target.value)}
                        required
                        className="mt-1 block w-full"
                    />
                    <InputError message={form.errors.alt} className="mt-2" />
                </div>

                <div>
                    <InputLabel
                        htmlFor="popup_link"
                        value="Link when clicked (optional)"
                    />
                    <TextInput
                        id="popup_link"
                        value={form.data.link}
                        placeholder="https://example.com or /news"
                        onChange={(e) => form.setData('link', e.target.value)}
                        className="mt-1 block w-full"
                    />
                    <InputError message={form.errors.link} className="mt-2" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel htmlFor="popup_frequency" value="Show" />
                        <select
                            id="popup_frequency"
                            value={form.data.frequency}
                            onChange={(e) =>
                                form.setData('frequency', e.target.value)
                            }
                            className={textareaClass}
                        >
                            <option value="every_visit">Once each visit</option>
                            <option value="daily">Once a day</option>
                            <option value="every_page">On every page</option>
                        </select>
                        <InputError
                            message={form.errors.frequency}
                            className="mt-2"
                        />
                    </div>
                    <div>
                        <InputLabel
                            htmlFor="popup_max_views"
                            value="Total times per visitor (empty = no limit)"
                        />
                        <TextInput
                            id="popup_max_views"
                            type="number"
                            min={1}
                            value={form.data.max_views}
                            onChange={(e) =>
                                form.setData('max_views', e.target.value)
                            }
                            className="mt-1 block w-full"
                        />
                        <InputError
                            message={form.errors.max_views}
                            className="mt-2"
                        />
                    </div>
                    <div>
                        <InputLabel
                            htmlFor="popup_transition"
                            value="Transition"
                        />
                        <select
                            id="popup_transition"
                            value={form.data.transition}
                            onChange={(e) =>
                                form.setData('transition', e.target.value)
                            }
                            className={textareaClass}
                        >
                            <option value="fade">Fade</option>
                            <option value="zoom">Zoom</option>
                            <option value="slide-up">Slide up</option>
                            <option value="slide-down">Slide down</option>
                            <option value="bounce">Bounce</option>
                            <option value="flip">Flip</option>
                        </select>
                        <InputError
                            message={form.errors.transition}
                            className="mt-2"
                        />
                    </div>
                    <div>
                        <InputLabel
                            htmlFor="popup_delay"
                            value="Wait before showing (seconds)"
                        />
                        <TextInput
                            id="popup_delay"
                            type="number"
                            min={0}
                            max={60}
                            value={form.data.delay}
                            onChange={(e) =>
                                form.setData('delay', e.target.value)
                            }
                            required
                            className="mt-1 block w-full"
                        />
                        <InputError
                            message={form.errors.delay}
                            className="mt-2"
                        />
                    </div>
                </div>

                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.data.reset_views}
                        onChange={(e) =>
                            form.setData('reset_views', e.target.checked)
                        }
                        className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                    />
                    Show it again to people who have already seen it
                </label>
                <div className="flex flex-wrap gap-3">
                    <PrimaryButton disabled={form.processing}>
                        Save
                    </PrimaryButton>
                    <SecondaryButton
                        onClick={() => setPreviewing(previewing + 1)}
                    >
                        Preview
                    </SecondaryButton>
                </div>
            </form>

            {previewing > 0 && (
                <SitePopup
                    key={previewing}
                    preview
                    popup={{
                        ...popup,
                        image_url: chosen || popup.image_url,
                        transition: form.data
                            .transition as SitePopupData['transition'],
                    }}
                />
            )}
        </Panel>
    );
}

function PaystackForm({ paystack }: { paystack: PaystackSettings }) {
    const form = useForm({
        public_key: paystack.public_key ?? '',
        secret_key: '',
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.post(route('admin.settings.paystack'), {
            preserveScroll: true,
            onFinish: () => form.reset('secret_key', 'password'),
        });
    };

    return (
        <Panel
            id="payments"
            icon={CreditCard}
            title="Payment keys"
            description="Your Paystack keys, from the Paystack dashboard under Settings, API Keys and Webhooks."
        >
            <form onSubmit={submit} className="space-y-4">
                <p className="rounded-lg bg-gold-50 p-3 text-sm">
                    {paystack.configured
                        ? `Online payments are on. Secret key ending ${paystack.secret_hint}.`
                        : 'Online payments are off until a secret key is saved.'}
                </p>
                <div>
                    <InputLabel htmlFor="public_key" value="Public key" />
                    <TextInput
                        id="public_key"
                        value={form.data.public_key}
                        placeholder="pk_test_..."
                        onChange={(e) =>
                            form.setData('public_key', e.target.value)
                        }
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.public_key}
                        className="mt-2"
                    />
                </div>
                <div>
                    <InputLabel
                        htmlFor="secret_key"
                        value="Secret key (leave empty to keep the saved one)"
                    />
                    <PasswordInput
                        id="secret_key"
                        autoComplete="off"
                        value={form.data.secret_key}
                        placeholder="sk_test_..."
                        onChange={(e) =>
                            form.setData('secret_key', e.target.value)
                        }
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.secret_key}
                        className="mt-2"
                    />
                </div>
                <div>
                    <InputLabel
                        htmlFor="paystack_password"
                        value="Your password, to confirm"
                    />
                    <PasswordInput
                        id="paystack_password"
                        autoComplete="current-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        required
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.password}
                        className="mt-2"
                    />
                </div>
                <p className="break-all text-sm text-neutral-600">
                    Webhook address for Paystack: {paystack.webhook_url}
                </p>
                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>
        </Panel>
    );
}

/** The usual port for each kind of encryption. */
const MAIL_PORTS: Record<MailSettings['encryption'], number> = {
    tls: 587,
    ssl: 465,
    none: 25,
};

function MailForm({ mail }: { mail: MailSettings }) {
    const { auth, branding } = usePage<PageProps>().props;
    const form = useForm({
        enabled: mail.enabled,
        host: mail.host,
        port: mail.port,
        encryption: mail.encryption,
        username: mail.username,
        mail_password: '',
        from_address: mail.from_address,
        from_name: mail.from_name,
        reply_to: mail.reply_to,
        emails: mail.emails,
        password: '',
    });
    const test = useForm({ email: auth.user?.email ?? '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.mail'), {
            preserveScroll: true,
            onFinish: () => form.reset('mail_password', 'password'),
        });
    };

    const sendTest: FormEventHandler = (e) => {
        e.preventDefault();

        test.post(route('admin.settings.mail.test'), { preserveScroll: true });
    };

    return (
        <Panel
            id="email"
            icon={Mail}
            title="Email"
            description="The mail server that password reset links and member emails are sent through."
        >
            <form onSubmit={submit} className="space-y-5">
                <p className="rounded-lg bg-gold-50 p-3 text-sm">
                    {mail.configured
                        ? `Emails are sent through ${mail.host} from ${mail.from_address}.`
                        : 'Emails are not being sent yet. Enter your mail server below, switch it on and send a test email.'}
                </p>

                <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={form.data.enabled}
                        onChange={(e) =>
                            form.setData('enabled', e.target.checked)
                        }
                        className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                    />
                    Send emails through this server
                </label>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">
                        Mail server (SMTP)
                    </h3>
                    <p className="text-xs text-neutral-600">
                        On cPanel, open Email Accounts, choose Connect Devices
                        next to the address and copy the outgoing server
                        details. It is usually mail.yourdomain.com, port 465
                        with SSL, and the full email address as the username.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
                        <div>
                            <InputLabel htmlFor="mail_host" value="Server" />
                            <TextInput
                                id="mail_host"
                                value={form.data.host}
                                placeholder="mail.yourchurch.org"
                                autoComplete="off"
                                onChange={(e) =>
                                    form.setData('host', e.target.value)
                                }
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={form.errors.host}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="mail_port" value="Port" />
                            <TextInput
                                id="mail_port"
                                type="number"
                                min={1}
                                max={65535}
                                value={form.data.port}
                                onChange={(e) =>
                                    form.setData('port', Number(e.target.value))
                                }
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={form.errors.port}
                                className="mt-2"
                            />
                        </div>
                    </div>
                    <div>
                        <InputLabel
                            htmlFor="mail_encryption"
                            value="Encryption"
                        />
                        <select
                            id="mail_encryption"
                            value={form.data.encryption}
                            onChange={(e) => {
                                const encryption = e.target
                                    .value as MailSettings['encryption'];

                                form.setData({
                                    ...form.data,
                                    encryption,
                                    port: MAIL_PORTS[encryption],
                                });
                            }}
                            className={textareaClass}
                        >
                            <option value="ssl">SSL (usually port 465)</option>
                            <option value="tls">
                                TLS / STARTTLS (usually port 587)
                            </option>
                            <option value="none">None (not recommended)</option>
                        </select>
                        <InputError
                            message={form.errors.encryption}
                            className="mt-2"
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <InputLabel
                                htmlFor="mail_username"
                                value="Username"
                            />
                            <TextInput
                                id="mail_username"
                                value={form.data.username}
                                placeholder="no-reply@yourchurch.org"
                                autoComplete="off"
                                onChange={(e) =>
                                    form.setData('username', e.target.value)
                                }
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={form.errors.username}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor="mail_password"
                                value={
                                    mail.password_saved
                                        ? 'Password (leave empty to keep the saved one)'
                                        : 'Password'
                                }
                            />
                            <PasswordInput
                                id="mail_password"
                                autoComplete="new-password"
                                value={form.data.mail_password}
                                onChange={(e) =>
                                    form.setData(
                                        'mail_password',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={form.errors.mail_password}
                                className="mt-2"
                            />
                        </div>
                    </div>
                </section>

                <section className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-sans text-sm font-semibold">Sender</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <InputLabel
                                htmlFor="mail_from_address"
                                value="Send from address"
                            />
                            <TextInput
                                id="mail_from_address"
                                type="email"
                                value={form.data.from_address}
                                placeholder="no-reply@yourchurch.org"
                                onChange={(e) =>
                                    form.setData('from_address', e.target.value)
                                }
                                className="mt-1 block w-full"
                            />
                            <p className="mt-1 text-xs text-neutral-600">
                                Use an address on the same mail server, or
                                emails may land in spam.
                            </p>
                            <InputError
                                message={form.errors.from_address}
                                className="mt-2"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor="mail_from_name"
                                value="Sender name"
                            />
                            <TextInput
                                id="mail_from_name"
                                value={form.data.from_name}
                                placeholder={branding.church_name}
                                onChange={(e) =>
                                    form.setData('from_name', e.target.value)
                                }
                                className="mt-1 block w-full"
                            />
                            <p className="mt-1 text-xs text-neutral-600">
                                Left empty, emails come from the church name.
                            </p>
                            <InputError
                                message={form.errors.from_name}
                                className="mt-2"
                            />
                        </div>
                    </div>
                    <div>
                        <InputLabel
                            htmlFor="mail_reply_to"
                            value="Replies go to (optional)"
                        />
                        <TextInput
                            id="mail_reply_to"
                            type="email"
                            value={form.data.reply_to}
                            placeholder="office@yourchurch.org"
                            onChange={(e) =>
                                form.setData('reply_to', e.target.value)
                            }
                            className="mt-1 block w-full"
                        />
                        <InputError
                            message={form.errors.reply_to}
                            className="mt-2"
                        />
                    </div>
                </section>

                <div className="border-t border-neutral-200 pt-4">
                    <fieldset className="space-y-2">
                        <legend className="text-sm font-semibold">
                            Emails to send
                        </legend>
                        <p className="text-xs text-neutral-600">
                            The forgot password email is always sent.
                        </p>
                        {Object.entries(mail.email_labels).map(([key, label]) => (
                            <label
                                key={key}
                                className="flex items-center gap-2 text-sm"
                            >
                                <input
                                    type="checkbox"
                                    checked={form.data.emails[key] ?? false}
                                    onChange={(e) =>
                                        form.setData('emails', {
                                            ...form.data.emails,
                                            [key]: e.target.checked,
                                        })
                                    }
                                    className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700"
                                />
                                {label}
                            </label>
                        ))}
                    </fieldset>
                </div>

                <div className="border-t border-neutral-200 pt-4">
                    <InputLabel
                        htmlFor="mail_confirm_password"
                        value="Your password, to confirm"
                    />
                    <PasswordInput
                        id="mail_confirm_password"
                        autoComplete="current-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        required
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.password}
                        className="mt-2"
                    />
                </div>
                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>

            <form
                onSubmit={sendTest}
                className="mt-8 space-y-3 rounded-2xl bg-neutral-50 p-4 ring-1 ring-neutral-200"
            >
                <h3 className="font-sans text-sm font-semibold">
                    Send a test email
                </h3>
                <p className="text-xs text-neutral-600">
                    Save your settings first, then send a test to check they
                    work. If it fails, the reason is shown here.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <TextInput
                        id="mail_test_email"
                        type="email"
                        aria-label="Send the test to"
                        value={test.data.email}
                        onChange={(e) => test.setData('email', e.target.value)}
                        required
                        className="block w-full"
                    />
                    <SecondaryButton
                        type="submit"
                        disabled={test.processing}
                        className="shrink-0 justify-center"
                    >
                        {test.processing ? 'Sending…' : 'Send test email'}
                    </SecondaryButton>
                </div>
                <InputError
                    message={test.errors.email}
                    className="break-words"
                />
            </form>
        </Panel>
    );
}

function PermissionsForm({
    offices,
    labels,
    churchWide,
}: {
    offices: OfficeRow[];
    labels: Record<string, string>;
    churchWide: string[];
}) {
    const form = useForm({
        offices: Object.fromEntries(
            offices.map((office) => [office.role, office.permissions]),
        ),
    });

    const toggle = (role: string, permission: string) => {
        const current = form.data.offices[role];

        form.setData('offices', {
            ...form.data.offices,
            [role]: current.includes(permission)
                ? current.filter((item) => item !== permission)
                : [...current, permission],
        });
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.permissions'), {
            preserveScroll: true,
        });
    };

    return (
        <Panel
            id="permissions"
            icon={ShieldCheck}
            title="Office permissions"
            description="Tick what Admins and each department office may do. Admins work across every department. The Head of Department always has everything in their department. Super admins can do everything."
        >
            <form onSubmit={submit}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-neutral-200 text-neutral-600">
                                <th scope="col" className="py-2 pr-2 font-medium">
                                    Permission
                                </th>
                                {offices.map((office) => (
                                    <th
                                        key={office.role}
                                        scope="col"
                                        className="w-24 p-2 text-center text-xs font-medium"
                                    >
                                        {office.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(labels).map(([permission, label]) => (
                                <tr
                                    key={permission}
                                    className="border-b border-neutral-200"
                                >
                                    <th
                                        scope="row"
                                        className="py-2 pr-2 font-normal"
                                    >
                                        {label}
                                    </th>
                                    {offices.map((office) =>
                                        churchWide.includes(permission) &&
                                        !office.church_wide ? (
                                            <td
                                                key={office.role}
                                                className="p-2 text-center text-neutral-600"
                                            >
                                                <span aria-hidden="true">—</span>
                                                <span className="sr-only">
                                                    Only for Admins
                                                </span>
                                            </td>
                                        ) : (
                                            <td
                                                key={office.role}
                                                className="p-2 text-center"
                                            >
                                                <input
                                                    type="checkbox"
                                                    aria-label={`${office.label}: ${label}`}
                                                    disabled={office.locked}
                                                    checked={
                                                        office.locked ||
                                                        form.data.offices[
                                                            office.role
                                                        ].includes(permission)
                                                    }
                                                    onChange={() =>
                                                        toggle(
                                                            office.role,
                                                            permission,
                                                        )
                                                    }
                                                    className="rounded border-neutral-200 text-primary-700 focus:ring-primary-700 disabled:opacity-50"
                                                />
                                            </td>
                                        ),
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <PrimaryButton disabled={form.processing} className="mt-4">
                    Save permissions
                </PrimaryButton>
            </form>
        </Panel>
    );
}

function RolesPanel({
    id,
    title,
    description,
    people,
    candidates,
    currentUserId,
    storeRoute,
    destroyRoute,
    addLabel,
}: {
    id: string;
    title: string;
    description: string;
    people: (Person & { email: string | null })[];
    candidates: Person[];
    currentUserId: number;
    storeRoute: string;
    destroyRoute: string;
    addLabel: string;
}) {
    const form = useForm({ user_id: '', password: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.post(route(storeRoute), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
            onError: () => form.reset('password'),
        });
    };

    return (
        <Panel id={id} icon={UserCog} title={title} description={description}>
            {people.length === 0 ? (
                <p className="text-sm text-neutral-600">None yet.</p>
            ) : (
                <ul className="divide-y divide-neutral-200 text-sm">
                    {people.map((person) => (
                        <li
                            key={person.id}
                            className="flex items-center justify-between gap-3 py-2"
                        >
                            <span className="min-w-0 truncate">
                                {person.full_name}
                            </span>
                            {person.id === currentUserId ? (
                                <span className="text-neutral-600">You</span>
                            ) : (
                                <DangerButton
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            route(destroyRoute, person.id),
                                            { preserveScroll: true },
                                        )
                                    }
                                >
                                    Remove
                                </DangerButton>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            <form onSubmit={submit} className="mt-4 space-y-3">
                <div>
                    <InputLabel htmlFor={`${id}-user`} value={addLabel} />
                    <select
                        id={`${id}-user`}
                        value={form.data.user_id}
                        required
                        onChange={(e) =>
                            form.setData('user_id', e.target.value)
                        }
                        className={textareaClass}
                    >
                        <option value="">Choose a member</option>
                        {candidates.map((person) => (
                            <option key={person.id} value={person.id}>
                                {person.full_name}
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.user_id} className="mt-2" />
                </div>
                <div>
                    <InputLabel
                        htmlFor={`${id}-password`}
                        value="Your password, to confirm"
                    />
                    <PasswordInput
                        id={`${id}-password`}
                        autoComplete="current-password"
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        required
                        className="mt-1 block w-full"
                    />
                    <InputError
                        message={form.errors.password}
                        className="mt-2"
                    />
                </div>
                <PrimaryButton disabled={form.processing}>
                    {addLabel}
                </PrimaryButton>
            </form>
        </Panel>
    );
}

function WhatsappForm({
    whatsapp,
}: {
    whatsapp: { greeting: string; temp_password: string };
}) {
    const form = useForm(whatsapp);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        form.put(route('admin.settings.whatsapp'), { preserveScroll: true });
    };

    return (
        <Panel
            id="whatsapp"
            icon={MessageCircle}
            title="WhatsApp message templates"
            description="Use {name} for the member, {church} for the church name and {password} for a temporary password."
        >
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="greeting" value="Greeting" />
                    <textarea
                        id="greeting"
                        rows={2}
                        value={form.data.greeting}
                        required
                        onChange={(e) =>
                            form.setData('greeting', e.target.value)
                        }
                        className={textareaClass}
                    />
                    <InputError message={form.errors.greeting} className="mt-2" />
                </div>
                <div>
                    <InputLabel
                        htmlFor="temp_password"
                        value="Temporary password"
                    />
                    <textarea
                        id="temp_password"
                        rows={3}
                        value={form.data.temp_password}
                        required
                        onChange={(e) =>
                            form.setData('temp_password', e.target.value)
                        }
                        className={textareaClass}
                    />
                    <InputError
                        message={form.errors.temp_password}
                        className="mt-2"
                    />
                </div>
                <PrimaryButton disabled={form.processing}>Save</PrimaryButton>
            </form>
        </Panel>
    );
}

export default function Settings({
    colors,
    defaultColors,
    services,
    whatsapp,
    popup,
    verseToast,
    home,
    idCard,
    paystack,
    mail,
    offices,
    permissionLabels,
    churchWidePermissions,
    superAdmins,
    admins,
    candidates,
    adminCandidates,
    currentUserId,
}: {
    colors: Record<keyof typeof COLOR_LABELS, string>;
    defaultColors: Record<keyof typeof COLOR_LABELS, string>;
    services: RecurringService[];
    whatsapp: { greeting: string; temp_password: string };
    popup: SitePopupData;
    verseToast: VerseToastData;
    home: HomeContent;
    idCard: IdCardDetails;
    paystack: PaystackSettings;
    mail: MailSettings;
    offices: OfficeRow[];
    permissionLabels: Record<string, string>;
    churchWidePermissions: string[];
    superAdmins: (Person & { email: string | null })[];
    admins: (Person & { email: string | null })[];
    candidates: Person[];
    adminCandidates: Person[];
    currentUserId: number;
}) {
    const [tab, setTab] = useState<SectionId>(tabFromHash);

    useEffect(() => {
        const follow = () => setTab(tabFromHash());

        window.addEventListener('hashchange', follow);

        return () => window.removeEventListener('hashchange', follow);
    }, []);

    const choose = (id: SectionId) => {
        setTab(id);
        window.history.replaceState(window.history.state, '', `#${id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <AdminLayout>
            <Head title="Settings" />

            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-700">
                        Admin
                    </p>
                    <h1 className="mt-1 text-3xl sm:text-4xl">Settings</h1>
                    <p className="mt-2 max-w-xl text-sm text-neutral-600">
                        Your church details, the public website, services,
                        permissions, email and payments. Changes in one tab are kept
                        while you look at another.
                    </p>
                </div>
            </div>

            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
                <aside className="sticky top-16 z-10 -mx-4 min-w-0 bg-neutral-50/90 px-4 py-2 backdrop-blur lg:top-20 lg:mx-0 lg:self-start lg:rounded-[1.5rem] lg:bg-white lg:p-3 lg:shadow-soft lg:ring-1 lg:ring-neutral-200/70 lg:backdrop-blur-none">
                    <SectionMenu current={tab} onSelect={choose} />
                </aside>

                <div className="min-w-0 max-w-4xl">
                    {(
                        [
                            ['church', <BrandingForm />],
                            ['idcard', <IdCardForm card={idCard} />],
                            [
                                'colours',
                                <ColorsForm
                                    colors={colors}
                                    defaults={defaultColors}
                                />,
                            ],
                            ['homepage', <HomepageForm home={home} />],
                            ['popup', <PopupForm popup={popup} />],
                            ['verses', <VerseToastForm toast={verseToast} />],
                            ['services', <ServicesForm services={services} />],
                            [
                                'permissions',
                                <PermissionsForm
                                    offices={offices}
                                    labels={permissionLabels}
                                    churchWide={churchWidePermissions}
                                />,
                            ],
                            [
                                'admins',
                                <div className="space-y-6">
                                    <RolesPanel
                                        id="church-admins"
                                        title="Admins"
                                        description="Admins work across every department, like a super admin, but can only do what is ticked for Admins under Permissions. They can never change these settings. Any department office they held ends."
                                        people={admins}
                                        candidates={adminCandidates}
                                        currentUserId={currentUserId}
                                        storeRoute="admin.settings.admins.store"
                                        destroyRoute="admin.settings.admins.destroy"
                                        addLabel="Add an Admin"
                                    />
                                    <RolesPanel
                                        id="admins"
                                        title="Super admins"
                                        description="Super admins can do everything, including these settings. Department admins are assigned on the Departments page."
                                        people={superAdmins}
                                        candidates={candidates}
                                        currentUserId={currentUserId}
                                        storeRoute="admin.settings.super-admins.store"
                                        destroyRoute="admin.settings.super-admins.destroy"
                                        addLabel="Add a super admin"
                                    />
                                </div>,
                            ],
                            ['whatsapp', <WhatsappForm whatsapp={whatsapp} />],
                            ['email', <MailForm mail={mail} />],
                            ['payments', <PaystackForm paystack={paystack} />],
                        ] as [SectionId, ReactNode][]
                    ).map(([id, panel]) => (
                        <div
                            key={id}
                            hidden={tab !== id}
                            className={tab === id ? 'animate-fade-up' : ''}
                        >
                            {panel}
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
