<?php

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Service;
use App\Models\User;
use App\Support\MediaLibrary;
use App\Support\ServiceGenerator;
use App\Support\Settings;
use Carbon\CarbonImmutable;
use Database\Seeders\DepartmentSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, DepartmentSeeder::class]);

    Storage::fake('public');

    $this->technical = Department::firstWhere('slug', 'technical-department');
    $this->superAdmin = User::factory()->create()->assignRole('super_admin');
    $this->admin = User::factory()->create(['department_id' => $this->technical->id])->assignRole('dept_admin');
    $this->member = User::factory()->create(['department_id' => $this->technical->id])->assignRole('member');

    $this->colors = Settings::DEFAULT_COLORS;
});

test('only super admins can use settings', function (string $user) {
    $actor = $this->{$user};

    $this->actingAs($actor)->get('/admin/settings')->assertForbidden();
    $this->actingAs($actor)->put(route('admin.settings.colors'), $this->colors)->assertForbidden();
    $this->actingAs($actor)->post(route('admin.settings.branding'), ['church_name' => 'X'])->assertForbidden();
    $this->actingAs($actor)->post(route('admin.settings.id-card'), ['church_name' => 'X'])->assertForbidden();
    $this->actingAs($actor)->post(route('admin.settings.super-admins.store'), ['user_id' => $actor->id, 'password' => 'password'])->assertForbidden();

    expect($actor->fresh()->hasRole('super_admin'))->toBeFalse()
        ->and(Settings::churchName())->toBe('Covenant Technical Department');
})->with(['admin', 'member']);

test('the church name reaches every page', function () {
    $this->actingAs($this->superAdmin)
        ->post(route('admin.settings.branding'), ['church_name' => 'Winners Chapel'])
        ->assertSessionHasNoErrors();

    $this->post('/logout');

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('branding.church_name', 'Winners Chapel'));
});

test('a logo upload replaces the old file and can be reset', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.branding'), [
        'church_name' => 'Church',
        'logo_dark' => UploadedFile::fake()->image('one.png', 900, 900),
    ])->assertSessionHasNoErrors();

    $first = Settings::get('logo_dark');
    Storage::disk('public')->assertExists($first);

    expect(getimagesizefromstring(Storage::disk('public')->get($first))[0])->toBe(640);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.branding'), [
        'church_name' => 'Church',
        'logo_dark' => UploadedFile::fake()->image('two.png'),
    ]);

    Storage::disk('public')->assertMissing($first);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.branding'), ['church_name' => 'Church', 'reset_logos' => true]);

    expect(Settings::logoUrl('dark'))->toBe('/images/logo-dark.webp');
});

test('saving without choosing a logo keeps the current one', function () {
    Settings::set('logo_light', 'branding/keep.png');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.branding'), ['church_name' => 'Church']);

    expect(Settings::get('logo_light'))->toBe('branding/keep.png');
});

test('id cards use the church name until their own details are set', function () {
    $this->actingAs($this->member)->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page
            ->where('card.church_name', 'Covenant Technical Department')
            ->where('card.branch', null)
            ->where('card.signature_url', null));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), [
        'church_name' => 'Living Faith Church',
        'tagline' => 'A.K.A Winners Chapel',
        'branch' => 'Morogbo',
        'signature' => UploadedFile::fake()->image('signature.png', 900, 300),
    ])->assertSessionHasNoErrors();

    $signature = Settings::get('id_card_signature');
    Storage::disk('public')->assertExists($signature);

    $this->actingAs($this->member)->get(route('id-card', $this->member))
        ->assertInertia(fn (Assert $page) => $page
            ->where('card.church_name', 'Living Faith Church')
            ->where('card.tagline', 'A.K.A Winners Chapel')
            ->where('card.branch', 'Morogbo')
            ->where('card.signature_url', Storage::disk('public')->url($signature)));
});

test('the id card signature is kept until it is replaced or removed', function () {
    $details = ['church_name' => 'Living Faith Church'];

    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), [...$details, 'signature' => UploadedFile::fake()->image('one.png')]);
    $first = Settings::get('id_card_signature');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), $details);
    expect(Settings::get('id_card_signature'))->toBe($first);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), [...$details, 'signature' => UploadedFile::fake()->image('two.png')]);
    Storage::disk('public')->assertMissing($first);
    $second = Settings::get('id_card_signature');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), [...$details, 'remove_signature' => true]);
    Storage::disk('public')->assertMissing($second);
    expect(Settings::idCard()['signature_url'])->toBeNull();
});

test('an id card signature must be a picture', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.id-card'), [
        'church_name' => 'Living Faith Church',
        'signature' => UploadedFile::fake()->createWithContent('x.svg', '<svg onload="alert(1)"/>'),
    ])->assertSessionHasErrors('signature');

    expect(Settings::get('id_card_signature'))->toBeNull();
});

test('an svg can not be uploaded as a logo', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.branding'), [
        'church_name' => 'Church',
        'logo_light' => UploadedFile::fake()->createWithContent('x.svg', '<svg onload="alert(1)"/>'),
    ])->assertSessionHasErrors('logo_light');
});

test('colours are written into the page as css variables', function () {
    $this->actingAs($this->superAdmin)
        ->put(route('admin.settings.colors'), [...$this->colors, 'primary_700' => '#123456'])
        ->assertSessionHasNoErrors();

    expect(Settings::cssVariables())->toContain('--primary-700: 18 52 86;');

    $this->get('/admin/settings')->assertSee('--primary-700: 18 52 86;', false);
});

test('colours that would make text unreadable are refused', function () {
    $this->actingAs($this->superAdmin)
        ->put(route('admin.settings.colors'), [...$this->colors, 'primary_700' => '#FFEEEE'])
        ->assertSessionHasErrors('primary_700');

    $this->actingAs($this->superAdmin)
        ->put(route('admin.settings.colors'), [...$this->colors, 'gold_500' => '#222222'])
        ->assertSessionHasErrors('gold_500');

    expect(Settings::colors())->toBe(Settings::DEFAULT_COLORS);
});

test('a colour must be a plain hex value so it can not break out of the style tag', function () {
    $this->actingAs($this->superAdmin)
        ->put(route('admin.settings.colors'), [...$this->colors, 'primary_900' => '</style><script>'])
        ->assertSessionHasErrors('primary_900');
});

test('the default colours pass the readability rules', function () {
    $this->actingAs($this->superAdmin)
        ->put(route('admin.settings.colors'), $this->colors)
        ->assertSessionHasNoErrors();
});

function recurring(array ...$services): array
{
    return ['services' => $services];
}

test('several services can recur on the same day', function () {
    Carbon::setTestNow('2026-11-01 05:00:00');

    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring(
        ['title' => 'First Service', 'day' => 0, 'opens' => '06:00', 'closes' => '08:00'],
        ['title' => 'Second Service', 'day' => 0, 'opens' => '08:00', 'closes' => '10:00'],
        ['title' => 'Third Service', 'day' => 0, 'opens' => '10:00', 'closes' => '12:00'],
    ))->assertSessionHasNoErrors();

    ServiceGenerator::generate();

    $titles = Service::whereDate('date', '2026-11-01')->orderBy('opens_at')->pluck('title')->all();

    expect($titles)->toBe(['First Service', 'Second Service', 'Third Service'])
        ->and(Service::where('type', 'sunday')->count())->toBe(9);

    Carbon::setTestNow();
});

test('a service can recur on any day', function () {
    Settings::set('services', [['key' => 'friday', 'title' => 'Vigil', 'day' => 5, 'opens' => '21:00', 'closes' => '23:00']]);

    $friday = CarbonImmutable::parse('2027-01-01');

    ServiceGenerator::generate($friday, $friday);

    expect(Service::first()->title)->toBe('Vigil')
        ->and(Service::first()->type)->toBe('special')
        ->and(Service::first()->recurring_key)->toBe('friday');
});

test('generating twice does not duplicate services', function () {
    ServiceGenerator::generate();
    $count = Service::count();

    ServiceGenerator::generate();

    expect(Service::count())->toBe($count);
});

test('the first visit of the day creates the coming services without the scheduler', function () {
    $this->travelTo('2026-11-02 10:00:00');

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('nextService.title', 'Wednesday Service')
        ->where('nextService.date_label', 'Wednesday, 4 November'));

    expect(Service::whereDate('date', '2026-11-08')->value('title'))->toBe('Sunday Service');

    $this->travelTo('2026-11-20 10:00:00');

    $this->get('/');

    expect(Service::whereDate('date', '2026-11-29')->exists())->toBeTrue();
});

test('new times apply to upcoming services but not to ones already used', function () {
    $this->travelTo('2026-11-03 10:00:00');

    ServiceGenerator::generate();

    $sundays = Service::where('recurring_key', 'sunday')->orderBy('date')->get();
    Attendance::create(['service_id' => $sundays[1]->id, 'user_id' => $this->member->id, 'method' => 'manual', 'checked_in_at' => now()]);

    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring(
        ['key' => 'sunday', 'title' => 'Sunday Service', 'day' => 0, 'opens' => '08:00', 'closes' => '12:00'],
    ))->assertSessionHasNoErrors();

    expect(Service::whereDate('date', $sundays[0]->date)->first()->opens_at->format('H:i'))->toBe('08:00')
        ->and($sundays[1]->fresh()->opens_at->format('H:i'))->toBe('07:00');
});

test('removing a recurring service removes its unused upcoming services', function () {
    $this->travelTo('2026-11-03 10:00:00');

    ServiceGenerator::generate();

    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring(
        ['key' => 'sunday', 'title' => 'Sunday Service', 'day' => 0, 'opens' => '07:00', 'closes' => '13:00'],
    ))->assertSessionHasNoErrors();

    expect(Service::where('recurring_key', 'wednesday')->exists())->toBeFalse()
        ->and(Service::where('recurring_key', 'sunday')->exists())->toBeTrue();
});

test('past services survive changes to the recurring list', function () {
    $past = Service::factory()->finished()->create(['department_id' => $this->technical->id, 'recurring_key' => 'sunday']);

    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring());

    expect(Service::find($past->id))->not->toBeNull();
});

test('every recurring service can be removed', function () {
    $this->travelTo('2026-11-03 10:00:00');

    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring())->assertSessionHasNoErrors();

    ServiceGenerator::generate();

    expect(Settings::services())->toBe([])
        ->and(Service::count())->toBe(0);
});

test('closing time must be after opening time', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring(
        ['title' => 'Bad', 'day' => 0, 'opens' => '13:00', 'closes' => '09:00'],
    ))->assertSessionHasErrors('services.0.closes');
});

test('a day must be a real weekday', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.services'), recurring(
        ['title' => 'Bad', 'day' => 9, 'opens' => '08:00', 'closes' => '09:00'],
    ))->assertSessionHasErrors('services.0.day');
});

function homeSettings(array $overrides = []): array
{
    return [
        'hero' => [
            'width' => 'wide',
            'height' => 'photo',
            'custom_height' => 720,
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 70,
            'title_size' => 72,
            'text_size' => 18,
        ],
        'slides' => [
            ['id' => 'welcome', 'label' => 'One', 'title' => 'New headline', 'accent' => 'Gold line', 'text' => 'A sentence'],
        ],
        'welcome' => [
            'eyebrow' => 'Hello',
            'title' => 'New welcome',
            'accent' => 'Word',
            'text' => 'New paragraph',
            'button_label' => 'Go',
            'button_link' => '/news',
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 0,
        ],
        'units' => [
            'eyebrow' => 'Behind the scenes',
            'title' => 'Our',
            'accent' => 'Units',
            'text' => 'Units sentence',
            'overlay_color' => '#1A1A1A',
            'overlay_opacity' => 80,
        ],
        'join' => [
            'eyebrow' => 'Come along',
            'title' => 'New join heading',
            'accent' => 'Today',
            'text' => 'Join sentence',
            'steps' => [
                ['title' => 'First step', 'text' => 'First sentence'],
                ['title' => 'Second step', 'text' => 'Second sentence'],
                ['title' => 'Third step', 'text' => 'Third sentence'],
            ],
        ],
        ...$overrides,
    ];
}

test('the homepage starts with the original content', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->has('home.slides', 3)
        ->where('home.slides.0.title', 'Serving with')
        ->where('home.welcome.image', '/images/site/cross.jpg'));
});

test('hero text and the welcome section can be changed', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings())
        ->assertSessionHasNoErrors();

    $this->post('/logout');

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->has('home.slides', 1)
        ->where('home.slides.0.title', 'New headline')
        ->where('home.slides.0.image', '/images/site/worship.jpg')
        ->where('home.welcome.text', 'New paragraph')
        ->where('home.welcome.button_link', '/news'));
});

test('the hero size and overlay can be changed', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.hero.width', 'wide')
        ->where('home.hero.height', 'photo')
        ->where('home.hero.title_size', 72)
        ->where('home.hero.text_size', 18));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['hero' => [
        'width' => 'full',
        'height' => 'custom',
        'custom_height' => 640,
        'overlay_color' => '#3b0a0a',
        'overlay_opacity' => 35,
        'title_size' => 88,
        'text_size' => 20,
    ]]))->assertRedirect()->assertSessionHasNoErrors();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.hero.width', 'full')
        ->where('home.hero.height', 'custom')
        ->where('home.hero.custom_height', 640)
        ->where('home.hero.overlay_color', '#3B0A0A')
        ->where('home.hero.overlay_opacity', 35)
        ->where('home.hero.title_size', 88)
        ->where('home.hero.text_size', 20));

    $this->get(route('news', ['type' => 'event']))->assertInertia(fn (Assert $page) => $page
        ->where('heroOverlay.color', '#3B0A0A')
        ->where('heroOverlay.opacity', 35));
});

test('hero settings saved before the text sizes existed get the default sizes', function () {
    $saved = Settings::home();
    unset($saved['hero']['title_size'], $saved['hero']['text_size']);
    Settings::set('home', $saved);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.hero.width', $saved['hero']['width'])
        ->where('home.hero.title_size', 72)
        ->where('home.hero.text_size', 18));
});

test('the hero settings only take known sizes and a dark overlay', function (array $hero, string $error) {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['hero' => [...homeSettings()['hero'], ...$hero]]))
        ->assertSessionHasErrors($error);
})->with([
    'an unknown width' => [['width' => 'huge'], 'hero.width'],
    'an unknown height' => [['height' => 'tiny'], 'hero.height'],
    'too short' => [['custom_height' => 200], 'hero.custom_height'],
    'too tall' => [['custom_height' => 2000], 'hero.custom_height'],
    'a light colour' => [['overlay_color' => '#F5F5F5'], 'hero.overlay_color'],
    'over 100' => [['overlay_opacity' => 120], 'hero.overlay_opacity'],
    'a tiny headline' => [['title_size' => 20], 'hero.title_size'],
    'a huge headline' => [['title_size' => 200], 'hero.title_size'],
    'a tiny sentence' => [['text_size' => 8], 'hero.text_size'],
    'a huge sentence' => [['text_size' => 60], 'hero.text_size'],
]);

test('the welcome picture starts without a shade and can be given one', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.welcome.overlay_opacity', 0));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['welcome' => [
        ...homeSettings()['welcome'],
        'overlay_color' => '#b81c19',
        'overlay_opacity' => 30,
    ]]))->assertRedirect()->assertSessionHasNoErrors();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.welcome.overlay_color', '#B81C19')
        ->where('home.welcome.overlay_opacity', 30));
});

test('the welcome picture slides through the hero pictures until it has its own', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.welcome.more_images', [])
        ->where('home.welcome.pictures', [
            '/images/site/cross.jpg',
            '/images/site/worship.jpg',
            '/images/site/congregation.jpg',
            '/images/site/stage.jpg',
            '/images/site/surrender.jpg',
        ]));
});

test('slider pictures can be added, kept and removed, and stay in the library', function () {
    $welcome = homeSettings()['welcome'];

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['welcome' => [
        ...$welcome,
        'more_images' => [
            ['image' => UploadedFile::fake()->image('desk.jpg', 1200, 800)],
            ['image' => UploadedFile::fake()->image('camera.jpg', 1200, 800)],
        ],
    ]]))->assertSessionHasNoErrors();

    [$desk, $camera] = Settings::home()['welcome']['more_images'];

    expect(MediaLibrary::usages($camera))->toContain('Homepage welcome slider picture 2');

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.welcome.pictures', [
            '/images/site/cross.jpg',
            Storage::disk('public')->url($desk),
            Storage::disk('public')->url($camera),
        ]));

    $this->post(route('admin.settings.home'), homeSettings(['welcome' => [
        ...$welcome,
        'more_images' => [['keep' => Storage::disk('public')->url($camera)]],
    ]]))->assertSessionHasNoErrors();

    expect(Settings::home()['welcome']['more_images'])->toBe([$camera]);
    Storage::disk('public')->assertExists($desk);
});

test('a slider picture can only be kept if it is already in the slider', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['welcome' => [
        ...homeSettings()['welcome'],
        'more_images' => [['keep' => '/storage/../../.env']],
    ]]))->assertSessionHasNoErrors();

    expect(Settings::home()['welcome']['more_images'])->toBe([]);
});

test('the welcome slider takes at most five extra pictures', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['welcome' => [
        ...homeSettings()['welcome'],
        'more_images' => array_fill(0, 6, ['keep' => null]),
    ]]))->assertSessionHasErrors('welcome.more_images');
});

test('the welcome shade needs a colour and an opacity from 0 to 100', function (array $overlay, string $error) {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['welcome' => [...homeSettings()['welcome'], ...$overlay]]))
        ->assertSessionHasErrors($error);
})->with([
    'not a colour' => [['overlay_color' => 'red'], 'welcome.overlay_color'],
    'over 100' => [['overlay_opacity' => 120], 'welcome.overlay_opacity'],
]);

test('the units section starts plain and its text can be changed', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.units.image', null)
        ->where('home.units.eyebrow', 'Behind every service'));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings())
        ->assertRedirect()->assertSessionHasNoErrors();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.units.eyebrow', 'Behind the scenes')
        ->where('home.units.accent', 'Units')
        ->where('home.units.overlay_opacity', 80));
});

test('the units section takes a background picture and overlay, and the picture can be removed', function () {
    Storage::fake('public');

    $data = homeSettings();
    $data['units']['image'] = UploadedFile::fake()->image('desk.jpg', 1600, 900);
    $data['units']['overlay_color'] = '#5a0f0f';
    $data['units']['overlay_opacity'] = 65;

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)
        ->assertRedirect()->assertSessionHasNoErrors();

    $units = Settings::home()['units'];

    Storage::disk('public')->assertExists($units['image']);
    expect($units['overlay_color'])->toBe('#5A0F0F')
        ->and($units['overlay_opacity'])->toBe(65);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.units.image', Storage::disk('public')->url($units['image'])));

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['units' => [...homeSettings()['units'], 'remove_image' => true]]))
        ->assertRedirect()->assertSessionHasNoErrors();

    expect(Settings::home()['units']['image'])->toBeNull();
    Storage::disk('public')->assertExists($units['image']);
});

test('the units overlay needs a dark colour and an opacity from 0 to 100', function (array $overlay, string $error) {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['units' => [...homeSettings()['units'], ...$overlay]]))
        ->assertSessionHasErrors($error);
})->with([
    'a light colour' => [['overlay_color' => '#F5F5F5'], 'units.overlay_color'],
    'over 100' => [['overlay_opacity' => 120], 'units.overlay_opacity'],
    'below 0' => [['overlay_opacity' => -5], 'units.overlay_opacity'],
]);

test('the units overlay can be turned right down', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['units' => [...homeSettings()['units'], 'overlay_opacity' => 0]]))
        ->assertRedirect()->assertSessionHasNoErrors();

    expect(Settings::home()['units']['overlay_opacity'])->toBe(0);
});

test('hero and welcome images can be uploaded and replaced ones stay in the library', function () {
    $data = homeSettings();
    $data['slides'][0]['image'] = UploadedFile::fake()->image('hero.jpg', 2000, 1000);
    $data['welcome']['image'] = UploadedFile::fake()->image('arch.jpg', 800, 1000);
    $data['welcome']['small_image'] = UploadedFile::fake()->image('round.jpg', 400, 400);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    $home = Settings::home();

    Storage::disk('public')->assertExists([$home['slides'][0]['image'], $home['welcome']['image'], $home['welcome']['small_image']]);

    $data = homeSettings();
    $data['slides'][0]['image'] = UploadedFile::fake()->image('new.jpg');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data);

    expect(Settings::home()['slides'][0]['image'])->not->toBe($home['slides'][0]['image']);
    Storage::disk('public')->assertExists([$home['slides'][0]['image'], $home['welcome']['image']]);
});

test('removed welcome pictures go back to the built-in ones, unless a new one is chosen', function () {
    $data = homeSettings();
    $data['welcome']['image'] = UploadedFile::fake()->image('arch.jpg', 800, 1000);
    $data['welcome']['small_image'] = UploadedFile::fake()->image('round.jpg', 400, 400);
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    $data = homeSettings();
    $data['welcome']['remove_image'] = true;
    $data['welcome']['remove_small_image'] = true;
    $data['welcome']['small_image'] = UploadedFile::fake()->image('newer.jpg', 400, 400);
    $this->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    $welcome = Settings::home()['welcome'];

    expect($welcome['image'])->toBe(Settings::DEFAULT_HOME['welcome']['image'])
        ->and($welcome['small_image'])->not->toBe(Settings::DEFAULT_HOME['welcome']['small_image'])
        ->and($welcome)->not->toHaveKeys(['remove_image', 'remove_small_image']);
});

test('the join the team section can be changed and keeps its pictures', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings())
        ->assertSessionHasNoErrors();

    $this->post('/logout');

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.join.eyebrow', 'Come along')
        ->where('home.join.title', 'New join heading')
        ->where('home.join.steps.1.title', 'Second step')
        ->where('home.join.steps.1.text', 'Second sentence')
        ->where('home.join.steps.1.image', '/images/site/auditorium.jpg'));
});

test('a join step picture can be replaced and the old one stays in the library', function () {
    $data = homeSettings();
    $data['join']['steps'][0]['image'] = UploadedFile::fake()->image('first.jpg', 800, 600);
    $data['join']['steps'][2]['image'] = UploadedFile::fake()->image('third.jpg', 800, 600);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    $steps = Settings::home()['join']['steps'];

    Storage::disk('public')->assertExists([$steps[0]['image'], $steps[2]['image']]);

    $data = homeSettings();
    $data['join']['steps'][0]['image'] = UploadedFile::fake()->image('newer.jpg', 800, 600);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    expect(Settings::home()['join']['steps'][0]['image'])->not->toBe($steps[0]['image']);
    Storage::disk('public')->assertExists([$steps[0]['image'], $steps[2]['image']]);
});

test('a homepage saved before the join section existed still shows it', function () {
    $saved = Settings::DEFAULT_HOME;
    unset($saved['join']);

    Settings::set('home', $saved);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('home.join.title', 'Your Place')
        ->has('home.join.steps', 3));
});

test('every join step needs a title and there must be three', function () {
    $data = homeSettings();
    $data['join']['steps'][1]['title'] = '';

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)
        ->assertSessionHasErrors('join.steps.1.title');

    $data = homeSettings();
    array_pop($data['join']['steps']);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)
        ->assertSessionHasErrors('join.steps');
});

test('slides can be added and a new slide needs a picture', function () {
    $data = homeSettings();
    $data['slides'][] = ['label' => 'Two', 'title' => 'Second'];

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)
        ->assertSessionHasErrors('slides.1.image');

    $data['slides'][1]['image'] = UploadedFile::fake()->image('two.jpg');

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)->assertSessionHasNoErrors();

    expect(Settings::home()['slides'])->toHaveCount(2);
});

test('at least one slide must remain', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), homeSettings(['slides' => []]))
        ->assertSessionHasErrors('slides');
});

test('the welcome button link must be safe', function () {
    $data = homeSettings();
    $data['welcome']['button_link'] = 'javascript:alert(1)';

    $this->actingAs($this->superAdmin)->post(route('admin.settings.home'), $data)
        ->assertSessionHasErrors('welcome.button_link');
});

test('only super admins can change the homepage', function () {
    $this->actingAs($this->admin)->post(route('admin.settings.home'), homeSettings())->assertForbidden();
});

function verseSettings(array $overrides = []): array
{
    return [
        'enabled' => true,
        'position' => 'top-left',
        'first_delay' => 5,
        'interval' => 30,
        'duration' => 8,
        'verses' => "John 3:16 | For God so loved the world\nPsalm 23:1 | The LORD is my shepherd",
        ...$overrides,
    ];
}

test('visitors receive the verse toast by default', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('verseToast.position', 'bottom-right')
        ->where('verseToast.verses.0.reference', 'John 3:16'));
});

test('position, timing and verses can be changed', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.verses'), verseSettings())->assertSessionHasNoErrors();

    expect(Settings::verseToast())->toMatchArray(['position' => 'top-left', 'interval' => 30])
        ->and(Settings::verseToast()['verses'])->toEqual([
            ['reference' => 'John 3:16', 'text' => 'For God so loved the world'],
            ['reference' => 'Psalm 23:1', 'text' => 'The LORD is my shepherd'],
        ]);
});

test('the verse toast can be switched off', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.verses'), verseSettings(['enabled' => false]));

    $this->post('/logout');

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('verseToast', null));
});

test('a verse line without a reference is refused with its line number', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.verses'), verseSettings(['verses' => "John 3:16 | Fine\nNo separator here"]))
        ->assertSessionHasErrors(['verses' => 'Line 2 needs a reference and a verse, like: John 3:16 | For God so loved the world']);
});

test('an unknown position or too-frequent interval is refused', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.verses'), verseSettings(['position' => 'middle', 'interval' => 2]))
        ->assertSessionHasErrors(['position', 'interval']);
});

test('only super admins can change the verse toast', function () {
    $this->actingAs($this->admin)->put(route('admin.settings.verses'), verseSettings())->assertForbidden();
});

function popupSettings(array $overrides = []): array
{
    return [
        'enabled' => true,
        'alt' => 'Greetings',
        'frequency' => 'every_visit',
        'transition' => 'zoom',
        'delay' => 2,
        ...$overrides,
    ];
}

test('visitors receive the covenant greetings pop-up by default', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('popup.image_url', '/images/site/covenant-greetings.webp')
        ->where('popup.enabled', true)
        ->where('popup.frequency', 'every_visit'));

    expect(file_exists(public_path('images/site/covenant-greetings.webp')))->toBeTrue();
});

test('the pop-up can be switched off', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['enabled' => false]))
        ->assertSessionHasNoErrors();

    $this->post('/logout');

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('popup', null));
});

test('link, frequency, count, transition and delay are all saved', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings([
        'link' => 'https://example.com/give',
        'frequency' => 'daily',
        'max_views' => 3,
        'transition' => 'bounce',
        'delay' => 5,
    ]))->assertSessionHasNoErrors();

    expect(Settings::popup())->toMatchArray([
        'link' => 'https://example.com/give',
        'frequency' => 'daily',
        'max_views' => 3,
        'transition' => 'bounce',
        'delay' => 5,
    ]);
});

test('a link can be a page on this site', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['link' => '/news']))
        ->assertSessionHasNoErrors();
});

test('unsafe links are refused', function (string $link) {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['link' => $link]))
        ->assertSessionHasErrors('link');
})->with(['javascript:alert(1)', 'data:text/html,x', '//evil.test', 'evil.test']);

test('an unknown transition or frequency is refused', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['transition' => 'spin', 'frequency' => 'hourly']))
        ->assertSessionHasErrors(['transition', 'frequency']);
});

test('uploading a new image replaces the old one and shows it to everyone again', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings([
        'image' => UploadedFile::fake()->image('one.png', 2000, 1000),
    ]))->assertSessionHasNoErrors();

    $first = Settings::popup();

    Storage::disk('public')->assertExists($first['image']);
    expect($first['version'])->toBe(2);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings([
        'image' => UploadedFile::fake()->image('two.png'),
    ]));

    expect(Settings::popup()['image'])->not->toBe($first['image'])
        ->and(Settings::popup()['version'])->toBe(3);
    Storage::disk('public')->assertExists($first['image']);
});

test('saving without a new image keeps the current one and the view counts', function () {
    Settings::set('popup', ['image' => 'popups/keep.webp', 'version' => 4]);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings());

    expect(Settings::popup()['image'])->toBe('popups/keep.webp')
        ->and(Settings::popup()['version'])->toBe(4);
});

test('it can be shown again and go back to the original image', function () {
    Settings::set('popup', ['image' => 'popups/old.webp', 'version' => 4]);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['reset_views' => true]));

    expect(Settings::popup()['version'])->toBe(5);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.popup'), popupSettings(['reset_image' => true]));

    expect(Settings::popup()['image'])->toBeNull();
});

test('only super admins can change the pop-up', function () {
    $this->actingAs($this->admin)->post(route('admin.settings.popup'), popupSettings(['enabled' => false]))->assertForbidden();
});

test('message templates are saved and shared with admins only', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.whatsapp'), [
        'greeting' => 'Shalom {name}',
        'temp_password' => 'Use {password}',
    ])->assertSessionHasNoErrors();

    $this->actingAs($this->admin)->get('/admin')
        ->assertInertia(fn (Assert $page) => $page->where('whatsappTemplates.greeting', 'Shalom {name}'));

    $this->actingAs($this->member)->get('/home')
        ->assertInertia(fn (Assert $page) => $page->where('whatsappTemplates', null));
});

test('the temporary password template must include the password', function () {
    $this->actingAs($this->superAdmin)->put(route('admin.settings.whatsapp'), [
        'greeting' => 'Hello',
        'temp_password' => 'Your password was reset',
    ])->assertSessionHasErrors('temp_password');
});

test('adding a super admin needs your own password', function () {
    $this->actingAs($this->superAdmin)->post(route('admin.settings.super-admins.store'), [
        'user_id' => $this->member->id, 'password' => 'wrong-password',
    ])->assertSessionHasErrors('password');

    expect($this->member->fresh()->hasRole('super_admin'))->toBeFalse();

    $this->actingAs($this->superAdmin)->post(route('admin.settings.super-admins.store'), [
        'user_id' => $this->member->id, 'password' => 'password',
    ])->assertSessionHasNoErrors();

    expect($this->member->fresh()->hasRole('super_admin'))->toBeTrue();
});

test('a suspended user can not become a super admin', function () {
    $this->member->update(['status' => 'suspended']);

    $this->actingAs($this->superAdmin)->post(route('admin.settings.super-admins.store'), [
        'user_id' => $this->member->id, 'password' => 'password',
    ])->assertSessionHasErrors('user_id');
});

test('you can not remove your own super admin role', function () {
    $this->actingAs($this->superAdmin)
        ->delete(route('admin.settings.super-admins.destroy', $this->superAdmin))
        ->assertStatus(422);

    expect($this->superAdmin->fresh()->hasRole('super_admin'))->toBeTrue();
});

test('removing another super admin makes them a member', function () {
    $other = User::factory()->create()->assignRole('super_admin');

    $this->actingAs($this->superAdmin)->delete(route('admin.settings.super-admins.destroy', $other))->assertRedirect();

    expect($other->fresh()->hasRole('member'))->toBeTrue()
        ->and($other->fresh()->hasRole('super_admin'))->toBeFalse();
});
