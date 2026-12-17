export interface User {
    id: number;
    full_name: string;
    phone: string | null;
    email: string | null;
    email_verified_at?: string;
    status: "pending" | "active" | "suspended";
    roles: string[];
    is_admin: boolean;
    office: string | null;
    permissions: string[];
    unit: string | null;
    department_id: number | null;
    department: string | null;
    photo_url: string | null;
    must_change_password: boolean;
}

export interface Department {
    id: number;
    name: string;
    slug: string;
    icon: string | null;
    description: string | null;
    status: "active" | "coming_soon";
    members_count: number;
    about: string | null;
    about_label: string | null;
    about_title: string | null;
    about_accent: string | null;
    image_url: string;
    has_banner: boolean;
    about_image_url: string | null;
    about_small_image_url: string | null;
    hero_slides: boolean;
    hero_images: string[];
}

export interface DepartmentContext {
    current_id: number | null;
    current_name: string | null;
    options: Pick<Department, "id" | "name">[] | null;
}

export interface HomeSlide {
    id: string;
    image: string;
    label: string;
    title: string;
    accent: string;
    text: string;
}

export interface HeroSettings {
    width: "full" | "wide" | "standard";
    height: "photo" | "screen" | "custom";
    custom_height: number;
    overlay_color: string;
    overlay_opacity: number;
    title_size: number;
    text_size: number;
}

export interface HomeContent {
    hero: HeroSettings;
    slides: HomeSlide[];
    welcome: {
        eyebrow: string;
        title: string;
        accent: string;
        text: string;
        button_label: string;
        button_link: string;
        image: string;
        small_image: string;
        /** Extra pictures chosen for the slider. */
        more_images: string[];
        /** Every picture the section slides through, its own first. */
        pictures: string[];
        overlay_color: string;
        overlay_opacity: number;
    };
    units: {
        eyebrow: string;
        title: string;
        accent: string;
        text: string;
        image: string | null;
        overlay_color: string;
        overlay_opacity: number;
    };
    join: {
        eyebrow: string;
        title: string;
        accent: string;
        text: string;
        steps: JoinStep[];
    };
}

export interface JoinStep {
    image: string;
    title: string;
    text: string;
}

export interface GalleryImage {
    id: number;
    caption: string | null;
    url: string;
}

/** The service or event a group of gallery pictures was taken at. */
export interface GalleryOccasion {
    key: string;
    title: string;
    date_label: string | null;
    is_service: boolean;
}

export interface VerseToastData {
    enabled: boolean;
    position: string;
    first_delay: number;
    interval: number;
    duration: number;
    verses: { reference: string; text: string }[];
}

export interface SitePopupData {
    enabled: boolean;
    image_url: string;
    link: string | null;
    alt: string;
    frequency: "every_page" | "every_visit" | "daily";
    max_views: number | null;
    transition: "fade" | "zoom" | "slide-up" | "slide-down" | "bounce" | "flip";
    delay: number;
    version: number;
}

/** What the printed ID cards say about the church. */
export interface IdCardDetails {
    church_name: string;
    tagline: string | null;
    branch: string | null;
    signature_url: string | null;
}

export interface Branding {
    church_name: string;
    logo_light_url: string;
    logo_dark_url: string;
}

export type MemberStatus = User["status"];

export interface MemberRow {
    id: number;
    member_id: string | null;
    full_name: string;
    phone: string | null;
    unit: string | null;
    status: MemberStatus;
    photo_url: string | null;
    can_manage: boolean;
    attendance_rate: number | null;
}

export interface TrendPoint {
    id: number;
    title: string;
    date: string;
    label: string;
    present: number;
    rate: number;
}

export interface CheckedInMember {
    id: number;
    attendance_id?: number;
    full_name: string;
    unit: string | null;
    member_id: string | null;
    photo_url: string | null;
    checked_in_at?: string;
    service?: string;
}

export interface MemberProfile {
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
    declared_at: string | null;
    admin_notes?: string | null;
}

export interface MemberRecord {
    id: number;
    department_id: number | null;
    department: string | null;
    member_id: string | null;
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
    status: MemberStatus;
    suspension_reason: string | null;
    photo_url: string | null;
    certificate_urls: { foundation: string | null; wofbi: string | null };
    profile: MemberProfile | null;
}

export interface PostCard {
    id: number;
    type: "news" | "event" | "announcement";
    title: string;
    venue: string | null;
    excerpt: string;
    image_url: string;
    day: string;
    month: string;
    date: string;
    date_label: string;
}

export type ElectionStatus = "upcoming" | "open" | "closed";

export interface BallotCandidate {
    id: number;
    full_name: string;
    unit: string | null;
    manifesto: string | null;
    photo_url: string | null;
}

export interface PositionResult {
    id: number;
    title: string;
    total: number;
    candidates: (BallotCandidate & { votes: number })[];
}

export interface Turnout {
    voted: number;
    eligible: number;
    percent: number;
}

export interface ReceiptReady {
    id: number;
    purpose: string;
    covers: string;
    amount: number;
    method: string;
    download_url: string;
    image_url: string;
}

export interface AppNotification {
    id: string;
    title: string;
    body: string;
    time: string;
    read: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    pendingReceipts: number;
    auth: {
        user: User;
    };
    departmentContext: DepartmentContext | null;
    singleDepartment: { name: string; slug: string } | null;
    branding: Branding;
    popup: SitePopupData | null;
    verseToast: VerseToastData | null;
    heroOverlay: { color: string; opacity: number };
    turnstileSiteKey: string | null;
    receiptReady: ReceiptReady | null;
    notifications: { unread: number; recent: AppNotification[] } | null;
    whatsappTemplates: { greeting: string; temp_password: string } | null;
    flash: {
        success: string | null;
        temp_password: string | null;
    };
};
