<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

/**
 * Church-wide settings stored in the database, with defaults until they are changed.
 */
class Settings
{
    private const CACHE_KEY = 'settings';

    public const DEFAULT_CHURCH_NAME = 'Covenant Technical Department';

    public const DEFAULT_COLORS = [
        'primary_900' => '#7A1210',
        'primary_700' => '#B81C19',
        'primary_500' => '#E52521',
        'gold_500' => '#D4AF37',
    ];

    public const DEFAULT_WHATSAPP = [
        'greeting' => 'Hello {name}, this is {church}.',
        'temp_password' => 'Hello {name}, your temporary {church} password is {password}. Please change it when you log in.',
    ];

    public const POPUP_FREQUENCIES = ['every_page', 'every_visit', 'daily'];

    public const POPUP_TRANSITIONS = ['fade', 'zoom', 'slide-up', 'slide-down', 'bounce', 'flip'];

    public const DEFAULT_POPUP = [
        'enabled' => true,
        'image' => null,
        'link' => null,
        'alt' => '2026 Covenant Greetings',
        'frequency' => 'every_visit',
        'max_views' => null,
        'transition' => 'zoom',
        'delay' => 2,
        'version' => 1,
    ];

    public const DEFAULT_BEST_MEMBER = [
        'enabled' => true,
        'attendance_weight' => 70,
        'on_time_minutes' => 60,
        'minimum_attendance' => 75,
        'minimum_days' => 2,
        'include_officers' => true,
    ];

    public const VERSE_POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right', 'random'];

    /**
     * The dark logo is shown on every page, so it is a small WebP. The light
     * one stays a PNG because emails carry it.
     */
    public const DEFAULT_LOGOS = [
        'light' => '/images/logo-light.png',
        'dark' => '/images/logo-dark.webp',
    ];

    /**
     * King James Version, which is free to reuse.
     */
    public const DEFAULT_VERSE_TOAST = [
        'enabled' => true,
        'position' => 'bottom-right',
        'first_delay' => 8,
        'interval' => 60,
        'duration' => 10,
        'verses' => [
            ['reference' => 'John 3:16', 'text' => 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'],
            ['reference' => 'Psalm 23:1', 'text' => 'The LORD is my shepherd; I shall not want.'],
            ['reference' => 'Philippians 4:13', 'text' => 'I can do all things through Christ which strengtheneth me.'],
            ['reference' => 'Proverbs 3:5', 'text' => 'Trust in the LORD with all thine heart; and lean not unto thine own understanding.'],
            ['reference' => 'Isaiah 40:31', 'text' => 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'],
            ['reference' => 'Romans 8:28', 'text' => 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.'],
            ['reference' => 'Joshua 1:9', 'text' => 'Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.'],
            ['reference' => 'Psalm 100:2', 'text' => 'Serve the LORD with gladness: come before his presence with singing.'],
            ['reference' => 'Colossians 3:23', 'text' => 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men;'],
            ['reference' => 'Galatians 6:9', 'text' => 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.'],
            ['reference' => '1 Corinthians 15:58', 'text' => 'Therefore, my beloved brethren, be ye stedfast, unmoveable, always abounding in the work of the Lord, forasmuch as ye know that your labour is not in vain in the Lord.'],
            ['reference' => 'Hebrews 11:1', 'text' => 'Now faith is the substance of things hoped for, the evidence of things not seen.'],
            ['reference' => 'Matthew 5:16', 'text' => 'Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.'],
            ['reference' => 'Psalm 46:1', 'text' => 'God is our refuge and strength, a very present help in trouble.'],
            ['reference' => 'Jeremiah 29:11', 'text' => 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.'],
            ['reference' => 'Romans 12:11', 'text' => 'Not slothful in business; fervent in spirit; serving the Lord;'],
            ['reference' => '1 Peter 4:10', 'text' => 'As every man hath received the gift, even so minister the same one to another, as good stewards of the manifold grace of God.'],
            ['reference' => 'Psalm 37:5', 'text' => 'Commit thy way unto the LORD; trust also in him; and he shall bring it to pass.'],
            ['reference' => 'Philippians 4:19', 'text' => 'But my God shall supply all your need according to his riches in glory by Christ Jesus.'],
            ['reference' => '2 Timothy 1:7', 'text' => 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.'],
            ['reference' => 'Psalm 118:24', 'text' => 'This is the day which the LORD hath made; we will rejoice and be glad in it.'],
        ],
    ];

    public const HERO_WIDTHS = ['full', 'wide', 'standard'];

    public const HERO_HEIGHTS = ['photo', 'screen', 'custom'];

    /** How many pictures the welcome section can slide through besides its own. */
    public const MORE_WELCOME_IMAGES = 5;

    public const DEFAULT_HOME = [
        'hero' => [
            'width' => 'wide',
            'height' => 'photo',
            'custom_height' => 720,
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 35,
            'title_size' => 72,
            'text_size' => 18,
        ],
        'slides' => [
            [
                'id' => 'welcome',
                'image' => '/images/site/worship.jpg',
                'label' => 'Welcome',
                'title' => 'Serving with',
                'accent' => 'Excellence',
                'text' => 'The people behind every sound, screen and light. Members, attendance, events and elections in one place.',
            ],
            [
                'id' => 'gather',
                'image' => '/images/site/congregation.jpg',
                'label' => 'Gather',
                'title' => 'Many Skills,',
                'accent' => 'One Team',
                'text' => 'Sound, media, lighting, projection and every technical worker, serving together.',
            ],
            [
                'id' => 'serve',
                'image' => '/images/site/stage.jpg',
                'label' => 'Serve',
                'title' => 'Faithful In',
                'accent' => 'Every Service',
                'text' => 'Check in, stay informed and take your place in the work.',
            ],
        ],
        'welcome' => [
            'eyebrow' => 'Welcome home',
            'title' => 'A Technical Team That Serves In',
            'accent' => 'Excellence',
            'text' => 'Every service depends on willing hands behind the scenes. From the sound desk to the projection booth, each unit plays its part so that every word is heard, every service is seen and people can worship without distraction.',
            'button_label' => 'Meet the department',
            'button_link' => '/departments',
            'image' => '/images/site/cross.jpg',
            'small_image' => '/images/site/surrender.jpg',
            'more_images' => [],
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 0,
        ],
        'units' => [
            'eyebrow' => 'Behind every service',
            'title' => 'Our',
            'accent' => 'Technical Units',
            'text' => 'Each unit has its own work. Together they keep every service heard, seen and running well.',
            'image' => null,
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 80,
        ],
        'join' => [
            'eyebrow' => 'Join the team',
            'title' => 'Your Place',
            'accent' => 'On The Team',
            'text' => 'Three simple steps to start serving with us.',
            'steps' => [
                [
                    'image' => '/images/site/gathering.jpg',
                    'title' => 'Register and get approved',
                    'text' => 'Share your details and photo. A department officer confirms them.',
                ],
                [
                    'image' => '/images/site/auditorium.jpg',
                    'title' => 'Check in with your QR code',
                    'text' => 'Show your personal code at every service. Your attendance is kept for you.',
                ],
                [
                    'image' => '/images/site/praise.jpg',
                    'title' => 'Stay part of the work',
                    'text' => 'Follow news and events, read announcements and vote in department elections.',
                ],
            ],
        ],
    ];

    public static function get(string $key, mixed $default = null): mixed
    {
        $stored = Cache::rememberForever(self::CACHE_KEY, fn () => Setting::pluck('value', 'key')->all());

        return $stored[$key] ?? $default;
    }

    public static function set(string $key, mixed $value): void
    {
        Setting::updateOrCreate(['key' => $key], ['value' => $value]);

        Cache::forget(self::CACHE_KEY);
    }

    public static function churchName(): string
    {
        return self::get('church_name', self::DEFAULT_CHURCH_NAME);
    }

    /**
     * @return array<string, string>
     */
    public static function colors(): array
    {
        return [...self::DEFAULT_COLORS, ...self::get('colors', [])];
    }

    /**
     * @return array<string, string>
     */
    public static function whatsapp(): array
    {
        return [...self::DEFAULT_WHATSAPP, ...self::get('whatsapp', [])];
    }

    /**
     * How the monthly best member is chosen.
     *
     * @return array<string, mixed>
     */
    public static function bestMember(): array
    {
        return [...self::DEFAULT_BEST_MEMBER, ...self::get('best_member', [])];
    }

    /**
     * The recurring services, as many as the church holds on any days.
     *
     * Each ends, and clocking out opens, at "ends", which is when attendance
     * closes unless set.
     *
     * @return array<int, array{key: string, title: string, day: int, opens: string, closes: string, ends: string}>
     */
    public static function services(): array
    {
        $recurring = config('covenant.services.recurring');

        return array_map(fn (array $service) => [...$service, 'ends' => $service['ends'] ?? $service['closes']], self::get('services', [
            ['key' => 'sunday', 'title' => 'Sunday Service', 'day' => 0, ...$recurring['sunday']],
            ['key' => 'wednesday', 'title' => 'Wednesday Service', 'day' => 3, ...$recurring['wednesday']],
        ]));
    }

    /**
     * The church name and branch shown at the top of the login and registration pages.
     *
     * @return array{name: string, branch: string|null}
     */
    public static function churchHeading(): array
    {
        $card = self::idCard();

        return ['name' => $card['church_name'], 'branch' => $card['branch']];
    }

    /**
     * What the printed ID cards say about the church. The name falls back to
     * the church name until one is set for the cards.
     *
     * @return array{church_name: string, tagline: ?string, branch: ?string, signature_url: ?string}
     */
    public static function idCard(): array
    {
        $card = self::get('id_card', []);
        $signature = self::get('id_card_signature');

        return [
            'church_name' => ($card['church_name'] ?? null) ?: self::churchName(),
            'tagline' => $card['tagline'] ?? null,
            'branch' => $card['branch'] ?? null,
            'signature_url' => $signature ? Storage::disk('public')->url($signature) : null,
        ];
    }

    public static function logoUrl(string $variant): string
    {
        $path = self::get("logo_{$variant}");

        return $path ? Storage::disk('public')->url($path) : self::DEFAULT_LOGOS[$variant];
    }

    /**
     * What every page needs to show the church's identity.
     *
     * @return array<string, string>
     */
    public static function branding(): array
    {
        return [
            'church_name' => self::churchName(),
            'logo_light_url' => self::logoUrl('light'),
            'logo_dark_url' => self::logoUrl('dark'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function popup(): array
    {
        return [...self::DEFAULT_POPUP, ...self::get('popup', [])];
    }

    /**
     * The pop-up as visitors receive it, or null when it is switched off.
     *
     * @return array<string, mixed>|null
     */
    public static function publicPopup(): ?array
    {
        $popup = self::popup();

        return $popup['enabled'] ? self::presentPopup($popup) : null;
    }

    /**
     * @param  array<string, mixed>  $popup
     * @return array<string, mixed>
     */
    public static function presentPopup(array $popup): array
    {
        return [
            ...collect($popup)->except('image')->all(),
            'image_url' => $popup['image']
                ? Storage::disk('public')->url($popup['image'])
                : '/images/site/covenant-greetings.webp',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function verseToast(): array
    {
        return [...self::DEFAULT_VERSE_TOAST, ...self::get('verse_toast', [])];
    }

    /**
     * The toast as visitors receive it, or null when there is nothing to show.
     *
     * @return array<string, mixed>|null
     */
    public static function publicVerseToast(): ?array
    {
        $toast = self::verseToast();

        return $toast['enabled'] && $toast['verses'] !== [] ? $toast : null;
    }

    /**
     * @return array{hero: array{width: string, height: string, custom_height: int, overlay_color: string, overlay_opacity: int, title_size: int, text_size: int}, slides: array<int, array<string, string>>, welcome: array<string, mixed>, units: array<string, mixed>, join: array<string, mixed>}
     */
    public static function home(): array
    {
        $home = [...self::DEFAULT_HOME, ...self::get('home', [])];
        $home['hero'] = [...self::DEFAULT_HOME['hero'], ...$home['hero']];
        $home['welcome'] = [...self::DEFAULT_HOME['welcome'], ...$home['welcome']];

        return $home;
    }

    /**
     * The shade over the pictures of every hero and page banner.
     *
     * @return array{color: string, opacity: int}
     */
    public static function heroOverlay(): array
    {
        $hero = self::home()['hero'];

        return ['color' => $hero['overlay_color'], 'opacity' => $hero['overlay_opacity']];
    }

    /**
     * The homepage content with image paths turned into addresses.
     *
     * @return array<string, mixed>
     */
    public static function presentHome(): array
    {
        $home = self::home();

        return [
            'hero' => $home['hero'],
            'slides' => array_map(
                fn (array $slide) => [...$slide, 'image' => self::imageUrl($slide['image'])],
                $home['slides'],
            ),
            'welcome' => [
                ...$home['welcome'],
                'image' => self::imageUrl($home['welcome']['image']),
                'small_image' => self::imageUrl($home['welcome']['small_image']),
                'more_images' => array_map(self::imageUrl(...), $home['welcome']['more_images']),
                'pictures' => self::welcomePictures($home),
            ],
            'units' => [
                ...$home['units'],
                'image' => $home['units']['image'] ? self::imageUrl($home['units']['image']) : null,
            ],
            'join' => [
                ...$home['join'],
                'steps' => array_map(
                    fn (array $step) => [...$step, 'image' => self::imageUrl($step['image'])],
                    $home['join']['steps'],
                ),
            ],
        ];
    }

    /**
     * The team's own photographs from the homepage, for the banners of
     * other pages.
     *
     * @return list<string>
     */
    public static function heroPictures(): array
    {
        $home = self::home();

        return array_values(array_unique(array_map(self::imageUrl(...), [
            ...array_column($home['slides'], 'image'),
            $home['welcome']['image'],
            $home['welcome']['small_image'],
        ])));
    }

    /**
     * The pictures the welcome section slides through: its own picture and
     * the extra ones chosen for it, or the hero pictures until there are any.
     *
     * @param  array<string, mixed>  $home
     * @return list<string>
     */
    private static function welcomePictures(array $home): array
    {
        $welcome = $home['welcome'];
        $others = $welcome['more_images'] !== []
            ? $welcome['more_images']
            : [...array_column($home['slides'], 'image'), $welcome['small_image']];

        return array_values(array_unique(array_map(self::imageUrl(...), [$welcome['image'], ...$others])));
    }

    /**
     * A saved picture's address. Built-in pictures already start with a slash.
     */
    public static function imageUrl(string $path): string
    {
        return str_starts_with($path, '/') ? $path : Storage::disk('public')->url($path);
    }

    /**
     * The colours as the "r g b" values the Tailwind theme reads at runtime.
     */
    public static function cssVariables(): string
    {
        $variables = [];

        foreach (self::colors() as $name => $hex) {
            $variables[] = '--'.str_replace('_', '-', $name).': '.implode(' ', self::rgb($hex)).';';
        }

        return implode(' ', $variables);
    }

    /**
     * @return array{int, int, int}
     */
    private static function rgb(string $hex): array
    {
        return array_map('hexdec', str_split(ltrim($hex, '#'), 2));
    }

    /**
     * WCAG contrast ratio between two colours.
     */
    public static function contrast(string $first, string $second): float
    {
        $luminance = function (string $hex): float {
            $channels = array_map(function (int $value) {
                $value /= 255;

                return $value <= 0.03928 ? $value / 12.92 : (($value + 0.055) / 1.055) ** 2.4;
            }, self::rgb($hex));

            return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
        };

        $values = [$luminance($first), $luminance($second)];

        return (max($values) + 0.05) / (min($values) + 0.05);
    }
}
