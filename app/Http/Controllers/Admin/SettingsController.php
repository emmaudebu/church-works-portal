<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\User;
use App\Notifications\TestEmail;
use App\Support\MailSettings;
use App\Support\MediaLibrary;
use App\Support\Offices;
use App\Support\Paystack;
use App\Support\ServiceGenerator;
use App\Support\Settings;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use Spatie\Permission\Models\Role;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class SettingsController extends Controller
{
    private const MINIMUM_TEXT_CONTRAST = 4.5;

    private const MINIMUM_HOVER_CONTRAST = 3.0;

    /**
     * Display the settings screen.
     */
    public function index(Request $request): Response
    {
        return Inertia::render('Admin/Settings', [
            'colors' => Settings::colors(),
            'defaultColors' => Settings::DEFAULT_COLORS,
            'services' => Settings::services(),
            'whatsapp' => Settings::whatsapp(),
            'idCard' => Settings::idCard(),
            'popup' => Settings::presentPopup(Settings::popup()),
            'home' => Settings::presentHome(),
            'verseToast' => Settings::verseToast(),
            'paystack' => [
                'public_key' => Settings::get('paystack_public'),
                'configured' => Paystack::isConfigured(),
                'secret_hint' => Paystack::isConfigured() ? substr((string) Paystack::secretKey(), -4) : null,
                'webhook_url' => route('paystack.webhook'),
            ],
            'mail' => [
                ...MailSettings::all(),
                'password_saved' => MailSettings::password() !== null,
                'configured' => MailSettings::isConfigured(),
                'email_labels' => MailSettings::EMAILS,
            ],
            'offices' => collect([Offices::ADMIN => 'Admin', ...Offices::LABELS])->map(fn (string $label, string $role) => [
                'role' => $role,
                'label' => $label,
                'locked' => $role === Offices::HEAD,
                'church_wide' => $role === Offices::ADMIN,
                'permissions' => Role::findByName($role, 'web')->permissions->pluck('name'),
            ])->values(),
            'permissionLabels' => [...Offices::PERMISSIONS, ...Offices::ADMIN_PERMISSIONS],
            'churchWidePermissions' => array_keys(Offices::ADMIN_PERMISSIONS),
            'superAdmins' => User::role('super_admin')->orderBy('full_name')->get(['id', 'full_name', 'email']),
            'admins' => User::role(Offices::ADMIN)->orderBy('full_name')->get(['id', 'full_name', 'email']),
            'candidates' => User::where('status', 'active')
                ->withoutRole('super_admin')
                ->orderBy('full_name')
                ->get(['id', 'full_name']),
            'adminCandidates' => User::where('status', 'active')
                ->withoutRole(['super_admin', Offices::ADMIN])
                ->with('roles:id,name')
                ->orderBy('full_name')
                ->get()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'full_name' => $user->office() ? "{$user->full_name} ({$user->office()})" : $user->full_name,
                ]),
            'currentUserId' => $request->user()->id,
        ]);
    }

    /**
     * Save the church name and logos.
     */
    public function updateBranding(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'church_name' => ['required', 'string', 'max:100'],
            'logo_light' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
            'logo_dark' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
            'reset_logos' => ['boolean'],
        ]);

        Settings::set('church_name', $validated['church_name']);

        foreach (['light', 'dark'] as $variant) {
            $key = "logo_{$variant}";

            if ($request->hasFile($key)) {
                $this->replaceLogo($key, $this->storeLogo($request->file($key)));
            } elseif ($request->boolean('reset_logos')) {
                $this->replaceLogo($key, null);
            }
        }

        return back()->with('success', 'Church details saved.');
    }

    /**
     * Save what the printed ID cards show: the church name, branch and the
     * signature on the back.
     */
    public function updateIdCard(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'church_name' => ['required', 'string', 'max:100'],
            'tagline' => ['nullable', 'string', 'max:100'],
            'branch' => ['nullable', 'string', 'max:100'],
            'signature' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
            'remove_signature' => ['boolean'],
        ]);

        Settings::set('id_card', collect($validated)->only(['church_name', 'tagline', 'branch'])->all());

        if ($request->hasFile('signature')) {
            $this->replaceLogo('id_card_signature', $this->storeLogo($request->file('signature')));
        } elseif ($request->boolean('remove_signature')) {
            $this->replaceLogo('id_card_signature', null);
        }

        return back()->with('success', 'ID card saved.');
    }

    /**
     * Save the theme colours, refusing any that would make text unreadable.
     */
    public function updateColors(Request $request): RedirectResponse
    {
        $hex = ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'];

        $readableOn = fn (string $text, float $minimum, string $message) => function (string $attribute, mixed $value, Closure $fail) use ($text, $minimum, $message) {
            if (preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value) && Settings::contrast($value, $text) < $minimum) {
                $fail($message);
            }
        };

        $tooLight = 'This colour is too light for white text to be readable.';

        Settings::set('colors', $request->validate([
            'primary_900' => [...$hex, $readableOn('#FFFFFF', self::MINIMUM_TEXT_CONTRAST, $tooLight)],
            'primary_700' => [...$hex, $readableOn('#FFFFFF', self::MINIMUM_TEXT_CONTRAST, $tooLight)],
            'primary_500' => [...$hex, $readableOn('#FFFFFF', self::MINIMUM_HOVER_CONTRAST, $tooLight)],
            'gold_500' => [...$hex, $readableOn('#1A1A1A', self::MINIMUM_TEXT_CONTRAST, 'This colour is too dark for dark text to be readable.')],
        ]));

        return back()->with('success', 'Colours saved.');
    }

    /**
     * Save the recurring services and rebuild the upcoming ones nobody has used.
     */
    public function updateServices(Request $request): RedirectResponse
    {
        $rules = [
            'services' => ['present', 'array', 'max:30'],
            'services.*.key' => ['nullable', 'string', 'max:40'],
            'services.*.title' => ['required', 'string', 'max:100'],
            'services.*.day' => ['required', 'integer', 'between:0,6'],
            'services.*.opens' => ['required', 'date_format:H:i'],
            'services.*.closes' => ['required', 'date_format:H:i'],
            'services.*.ends' => ['nullable', 'date_format:H:i'],
        ];

        foreach (array_keys((array) $request->input('services')) as $index) {
            $rules["services.{$index}.closes"][] = "after:services.{$index}.opens";
            $rules["services.{$index}.ends"][] = "after:services.{$index}.opens";
        }

        $validated = $request->validate($rules);

        $known = collect(Settings::services())->pluck('key');
        $used = collect();

        $services = collect($validated['services'])->map(function (array $service) use ($known, $used) {
            $key = $service['key'] ?? null;

            if (! $known->contains($key) || $used->contains($key)) {
                $key = Str::random(12);
            }

            $used->push($key);

            return [...$service, 'key' => $key, 'day' => (int) $service['day'], 'ends' => $service['ends'] ?? $service['closes']];
        })->values()->all();

        Settings::set('services', $services);

        Service::whereNotNull('recurring_key')
            ->where('opens_at', '>', now())
            ->whereDoesntHave('attendance')
            ->forceDelete();

        ServiceGenerator::generate();

        return back()->with('success', 'Services saved.');
    }

    /**
     * Save the homepage hero size, text sizes and overlay, slider, welcome and join the team sections. Uploaded
     * pictures replace the old ones, which are removed once nothing uses them.
     */
    public function updateHome(Request $request): RedirectResponse
    {
        $picture = ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:8192'];

        $validated = $request->validate([
            'hero.width' => ['required', Rule::in(Settings::HERO_WIDTHS)],
            'hero.height' => ['required', Rule::in(Settings::HERO_HEIGHTS)],
            'hero.custom_height' => ['required', 'integer', 'min:360', 'max:1200'],
            'hero.overlay_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/', $this->darkEnoughForWhiteText()],
            'hero.overlay_opacity' => ['required', 'integer', 'min:0', 'max:100'],
            'hero.title_size' => ['required', 'integer', 'min:40', 'max:104'],
            'hero.text_size' => ['required', 'integer', 'min:14', 'max:28'],
            'slides' => ['required', 'array', 'min:1', 'max:6'],
            'slides.*.id' => ['nullable', 'string', 'max:40'],
            'slides.*.label' => ['required', 'string', 'max:30'],
            'slides.*.title' => ['required', 'string', 'max:60'],
            'slides.*.accent' => ['nullable', 'string', 'max:60'],
            'slides.*.text' => ['nullable', 'string', 'max:200'],
            'slides.*.image' => $picture,
            'welcome.eyebrow' => ['nullable', 'string', 'max:50'],
            'welcome.title' => ['required', 'string', 'max:100'],
            'welcome.accent' => ['nullable', 'string', 'max:60'],
            'welcome.text' => ['required', 'string', 'max:800'],
            'welcome.button_label' => ['required', 'string', 'max:40'],
            'welcome.button_link' => ['required', 'string', 'max:500', $this->safeLink()],
            'welcome.image' => $picture,
            'welcome.small_image' => $picture,
            'welcome.remove_image' => ['nullable', 'boolean'],
            'welcome.remove_small_image' => ['nullable', 'boolean'],
            'welcome.more_images' => ['nullable', 'array', 'max:'.Settings::MORE_WELCOME_IMAGES],
            'welcome.more_images.*.keep' => ['nullable', 'string'],
            'welcome.more_images.*.image' => $picture,
            'welcome.overlay_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'welcome.overlay_opacity' => ['required', 'integer', 'min:0', 'max:100'],
            'units.eyebrow' => ['nullable', 'string', 'max:50'],
            'units.title' => ['required', 'string', 'max:100'],
            'units.accent' => ['nullable', 'string', 'max:60'],
            'units.text' => ['nullable', 'string', 'max:300'],
            'units.image' => $picture,
            'units.remove_image' => ['nullable', 'boolean'],
            'units.overlay_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/', $this->darkEnoughForWhiteText()],
            'units.overlay_opacity' => ['required', 'integer', 'min:0', 'max:100'],
            'join.eyebrow' => ['nullable', 'string', 'max:50'],
            'join.title' => ['required', 'string', 'max:100'],
            'join.accent' => ['nullable', 'string', 'max:60'],
            'join.text' => ['required', 'string', 'max:300'],
            'join.steps' => ['required', 'array', 'size:3'],
            'join.steps.*.title' => ['required', 'string', 'max:80'],
            'join.steps.*.text' => ['required', 'string', 'max:300'],
            'join.steps.*.image' => $picture,
            ...MediaLibrary::rules('slides.*.image', 'welcome.image', 'welcome.small_image', 'welcome.more_images.*.image', 'units.image', 'join.steps.*.image'),
        ]);

        $current = Settings::home();
        $existing = collect($current['slides'])->keyBy('id');

        foreach ($validated['slides'] as $index => $slide) {
            if (! MediaLibrary::chosen($request, "slides.{$index}.image") && ! $existing->has($slide['id'] ?? '')) {
                throw ValidationException::withMessages(["slides.{$index}.image" => 'Please choose a picture for this slide.']);
            }
        }

        $slides = collect($validated['slides'])->map(function (array $slide, int $index) use ($request, $existing) {
            $old = $existing->get($slide['id'] ?? '');

            return [
                'id' => $old['id'] ?? Str::random(12),
                'image' => MediaLibrary::resolve($request, "slides.{$index}.image", $old['image'] ?? null),
                ...collect($slide)->only(['label', 'title', 'accent', 'text'])->map(fn ($value) => $value ?? '')->all(),
            ];
        })->values()->all();

        $keptWelcomeImages = collect($current['welcome']['more_images'])->keyBy(fn (string $path) => Settings::imageUrl($path));

        $welcome = [
            ...collect($validated['welcome'])->except(['image', 'small_image', 'image_media', 'small_image_media', 'remove_image', 'remove_small_image', 'more_images', 'overlay_color', 'overlay_opacity'])->map(fn ($value) => $value ?? '')->all(),
            'image' => $this->pictureOrDefault($request, 'welcome.image', $current['welcome']['image'], Settings::DEFAULT_HOME['welcome']['image']),
            'small_image' => $this->pictureOrDefault($request, 'welcome.small_image', $current['welcome']['small_image'], Settings::DEFAULT_HOME['welcome']['small_image']),
            'more_images' => collect($validated['welcome']['more_images'] ?? [])
                ->map(fn (array $item, int $index) => MediaLibrary::resolve($request, "welcome.more_images.{$index}.image", $keptWelcomeImages->get($item['keep'] ?? '')))
                ->filter()
                ->values()
                ->all(),
            'overlay_color' => strtoupper($validated['welcome']['overlay_color']),
            'overlay_opacity' => (int) $validated['welcome']['overlay_opacity'],
        ];

        $units = [
            ...collect($validated['units'])->only(['eyebrow', 'title', 'accent', 'text'])->map(fn ($value) => $value ?? '')->all(),
            'image' => MediaLibrary::chosen($request, 'units.image') || ! $request->boolean('units.remove_image')
                ? MediaLibrary::resolve($request, 'units.image', $current['units']['image'])
                : null,
            'overlay_color' => strtoupper($validated['units']['overlay_color']),
            'overlay_opacity' => (int) $validated['units']['overlay_opacity'],
        ];

        $join = [
            ...collect($validated['join'])->except('steps')->map(fn ($value) => $value ?? '')->all(),
            'steps' => collect($validated['join']['steps'])->map(fn (array $step, int $index) => [
                'title' => $step['title'],
                'text' => $step['text'],
                'image' => MediaLibrary::resolve($request, "join.steps.{$index}.image", $current['join']['steps'][$index]['image']),
            ])->values()->all(),
        ];

        $hero = [
            'width' => $validated['hero']['width'],
            'height' => $validated['hero']['height'],
            'custom_height' => (int) $validated['hero']['custom_height'],
            'overlay_color' => strtoupper($validated['hero']['overlay_color']),
            'overlay_opacity' => (int) $validated['hero']['overlay_opacity'],
            'title_size' => (int) $validated['hero']['title_size'],
            'text_size' => (int) $validated['hero']['text_size'],
        ];

        $home = ['hero' => $hero, 'slides' => $slides, 'welcome' => $welcome, 'units' => $units, 'join' => $join];

        Settings::set('home', $home);

        return back()->with('success', 'Homepage saved.');
    }

    /**
     * Save the Paystack keys. The secret key is encrypted and never sent back
     * to the browser; leaving it empty keeps the one already saved.
     */
    public function updatePaystack(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'public_key' => ['nullable', 'string', 'max:200', 'regex:/^pk_(test|live)_/'],
            'secret_key' => ['nullable', 'string', 'max:200', 'regex:/^sk_(test|live)_/'],
            'password' => ['required', 'current_password'],
        ], [
            'public_key.regex' => 'A public key starts with pk_test_ or pk_live_.',
            'secret_key.regex' => 'A secret key starts with sk_test_ or sk_live_.',
        ]);

        Settings::set('paystack_public', $validated['public_key'] ?? null);

        if (! empty($validated['secret_key'])) {
            Settings::set('paystack_secret', Crypt::encryptString($validated['secret_key']));
        }

        return back()->with('success', 'Payment keys saved.');
    }

    /**
     * Save the SMTP server, the sender and which emails go out. The server
     * password is encrypted and never sent back to the browser; leaving it
     * empty keeps the one already saved.
     */
    public function updateMail(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['boolean'],
            'host' => ['nullable', 'required_if_accepted:enabled', 'string', 'max:255'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'encryption' => ['required', Rule::in(MailSettings::ENCRYPTIONS)],
            'username' => ['nullable', 'string', 'max:255'],
            'mail_password' => ['nullable', 'string', 'max:255'],
            'from_address' => ['nullable', 'required_if_accepted:enabled', 'email', 'max:255'],
            'from_name' => ['nullable', 'string', 'max:100'],
            'reply_to' => ['nullable', 'email', 'max:255'],
            'emails' => ['array'],
            'emails.*' => ['boolean'],
            'password' => ['required', 'current_password'],
        ], [
            'host.required_if_accepted' => 'Enter the SMTP server to send emails through.',
            'from_address.required_if_accepted' => 'Enter the address emails are sent from.',
        ]);

        Settings::set('mail', [
            'enabled' => (bool) ($validated['enabled'] ?? false),
            'host' => trim($validated['host'] ?? ''),
            'port' => (int) $validated['port'],
            'encryption' => $validated['encryption'],
            'username' => trim($validated['username'] ?? ''),
            'from_address' => $validated['from_address'] ?? '',
            'from_name' => trim($validated['from_name'] ?? ''),
            'reply_to' => $validated['reply_to'] ?? '',
            'emails' => collect(MailSettings::EMAILS)
                ->map(fn (string $label, string $email) => (bool) ($validated['emails'][$email] ?? false))
                ->all(),
        ]);

        if (! empty($validated['mail_password'])) {
            Settings::set('mail_password', Crypt::encryptString($validated['mail_password']));
        }

        // Queue workers keep the old server until they restart.
        Artisan::call('queue:restart');

        return back()->with('success', 'Email settings saved.');
    }

    /**
     * Send a test email through the saved server, showing why it failed if it did.
     */
    public function sendTestEmail(Request $request): RedirectResponse
    {
        $validated = $request->validate(['email' => ['required', 'email', 'max:255']]);

        try {
            Notification::route('mail', $validated['email'])->notifyNow(new TestEmail);
        } catch (TransportExceptionInterface $exception) {
            return back()->withErrors(['email' => 'The email could not be sent: '.$exception->getMessage()]);
        }

        return back()->with('success', "Test email sent to {$validated['email']}.");
    }

    /**
     * Save the Bible verse toast. Verses are typed one per line as
     * "Reference | Verse text".
     */
    public function updateVerseToast(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'position' => ['required', Rule::in(Settings::VERSE_POSITIONS)],
            'first_delay' => ['required', 'integer', 'min:1', 'max:600'],
            'interval' => ['required', 'integer', 'min:15', 'max:3600'],
            'duration' => ['required', 'integer', 'min:4', 'max:60'],
            'verses' => ['required', 'string', 'max:50000'],
        ]);

        $verses = [];

        foreach (preg_split('/\R/', $validated['verses'], flags: PREG_SPLIT_NO_EMPTY) as $number => $line) {
            $parts = array_map('trim', explode('|', $line, 2));

            if (count($parts) !== 2 || $parts[0] === '' || $parts[1] === '') {
                throw ValidationException::withMessages([
                    'verses' => 'Line '.($number + 1).' needs a reference and a verse, like: John 3:16 | For God so loved the world',
                ]);
            }

            $verses[] = ['reference' => $parts[0], 'text' => $parts[1]];
        }

        Settings::set('verse_toast', [...$validated, 'verses' => $verses]);

        return back()->with('success', 'Verse toast saved.');
    }

    /**
     * Save the visitor pop-up. Changing the picture or asking to show it again
     * starts every visitor's count from zero.
     */
    public function updatePopup(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'image' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:10240'],
            'link' => ['nullable', 'string', 'max:500', $this->safeLink()],
            'alt' => ['required', 'string', 'max:200'],
            'frequency' => ['required', Rule::in(Settings::POPUP_FREQUENCIES)],
            'max_views' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'transition' => ['required', Rule::in(Settings::POPUP_TRANSITIONS)],
            'delay' => ['required', 'integer', 'min:0', 'max:60'],
            'reset_views' => ['boolean'],
            'reset_image' => ['boolean'],
            ...MediaLibrary::rules('image'),
        ]);

        $popup = Settings::popup();
        $restart = $request->boolean('reset_views');

        if (MediaLibrary::chosen($request, 'image') || $request->boolean('reset_image')) {
            $popup['image'] = match (true) {
                $request->hasFile('image') => $this->storePopupImage($request->file('image')),
                $request->filled('image_media') => MediaLibrary::resolve($request, 'image'),
                default => null,
            };
            $restart = true;
        }

        Settings::set('popup', [
            ...$popup,
            ...collect($validated)->except(['image', 'image_media', 'reset_views', 'reset_image'])->all(),
            'version' => $popup['version'] + ($restart ? 1 : 0),
        ]);

        return back()->with('success', 'Pop-up saved.');
    }

    /**
     * Save the WhatsApp message templates.
     */
    public function updateWhatsapp(Request $request): RedirectResponse
    {
        Settings::set('whatsapp', $request->validate([
            'greeting' => ['required', 'string', 'max:500'],
            'temp_password' => ['required', 'string', 'max:500', function (string $attribute, mixed $value, Closure $fail) {
                if (! str_contains((string) $value, '{password}')) {
                    $fail('This message must include {password}.');
                }
            }],
        ]));

        return back()->with('success', 'Message templates saved.');
    }

    /**
     * Choose what each department office may do. The Head of Department keeps
     * everything, so a department can never lock itself out.
     */
    public function updatePermissions(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'offices' => ['required', 'array'],
            'offices.*' => ['array'],
            'offices.*.*' => [Rule::in(Offices::allPermissions())],
        ]);

        foreach (array_diff(Offices::roles(), [Offices::HEAD]) as $office) {
            Role::findByName($office, 'web')->syncPermissions(
                array_intersect($validated['offices'][$office] ?? [], Offices::permissions()),
            );
        }

        Role::findByName(Offices::ADMIN, 'web')->syncPermissions($validated['offices'][Offices::ADMIN] ?? []);

        return back()->with('success', 'Permissions saved.');
    }

    /**
     * Give someone full control of the system. The admin's password is required
     * because this is the most powerful change in the app.
     */
    public function storeSuperAdmin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'password' => ['required', 'current_password'],
        ]);

        $user = User::findOrFail($validated['user_id']);

        if (! $user->isActive()) {
            throw ValidationException::withMessages(['user_id' => 'Only an active member can be a super admin.']);
        }

        $user->syncRoles(['super_admin']);

        return back()->with('success', "{$user->full_name} is now a super admin.");
    }

    /**
     * Return a super admin to being a member. You can't remove yourself, which
     * also means there is always at least one left.
     */
    public function destroySuperAdmin(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->hasRole('super_admin'), 404);
        abort_if($request->user()->is($user), 422, 'You can not remove your own super admin role.');

        $user->syncRoles(['member']);

        return back()->with('success', "{$user->full_name} is no longer a super admin.");
    }

    /**
     * Make someone an Admin, who works across every department with the
     * permissions ticked for Admins. Any department office they held ends.
     */
    public function storeAdmin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'password' => ['required', 'current_password'],
        ]);

        $user = User::findOrFail($validated['user_id']);

        if (! $user->isActive()) {
            throw ValidationException::withMessages(['user_id' => 'Only an active member can be an Admin.']);
        }

        if ($user->hasRole('super_admin')) {
            throw ValidationException::withMessages(['user_id' => 'A super admin can already do everything.']);
        }

        $user->syncRoles([Offices::ADMIN]);

        return back()->with('success', "{$user->full_name} is now an Admin.");
    }

    /**
     * Return an Admin to being a member.
     */
    public function destroyAdmin(User $user): RedirectResponse
    {
        abort_unless($user->hasRole(Offices::ADMIN), 404);

        $user->syncRoles(['member']);

        return back()->with('success', "{$user->full_name} is no longer an Admin.");
    }

    /**
     * Only web addresses and pages on this site, never script links.
     */
    /**
     * An overlay colour must be dark enough for the white text on top of it.
     */
    private function darkEnoughForWhiteText(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) {
            if (preg_match('/^#[0-9a-fA-F]{6}$/', (string) $value) && Settings::contrast($value, '#FFFFFF') < self::MINIMUM_TEXT_CONTRAST) {
                $fail('This colour is too light for the white text on top of it.');
            }
        };
    }

    private function safeLink(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) {
            if (! preg_match('#^(https?://|/(?!/))#i', (string) $value)) {
                $fail('Enter a full web address starting with https://, or a page on this site starting with /.');
            }
        };
    }

    /**
     * WebP keeps transparent edges at a fraction of a PNG's size.
     */
    /**
     * A section's picture after saving: the new one, the built-in one when the
     * admin removed theirs, or the one it already had.
     */
    private function pictureOrDefault(Request $request, string $key, ?string $current, ?string $default): ?string
    {
        $section = Str::beforeLast($key, '.');
        $field = Str::afterLast($key, '.');

        if (! MediaLibrary::chosen($request, $key) && $request->boolean("{$section}.remove_{$field}")) {
            return $default;
        }

        return MediaLibrary::resolve($request, $key, $current);
    }

    private function storePopupImage(UploadedFile $file): string
    {
        $encoded = ImageManager::usingDriver(Driver::class)
            ->decodePath($file->getRealPath())
            ->scaleDown(width: 1500)
            ->encodeUsingMediaType('image/webp', quality: 86);

        $path = 'popups/'.Str::uuid().'.webp';

        Storage::disk('public')->put($path, (string) $encoded);

        MediaLibrary::register($path, $file);

        return $path;
    }

    private function storeLogo(UploadedFile $file): string
    {
        $encoded = ImageManager::usingDriver(Driver::class)
            ->decodePath($file->getRealPath())
            ->scaleDown(width: 640)
            ->encodeUsingMediaType('image/png');

        $path = 'branding/'.Str::uuid().'.png';

        Storage::disk('public')->put($path, (string) $encoded);

        return $path;
    }

    private function replaceLogo(string $key, ?string $path): void
    {
        if ($old = Settings::get($key)) {
            Storage::disk('public')->delete($old);
        }

        Settings::set($key, $path);
    }
}
