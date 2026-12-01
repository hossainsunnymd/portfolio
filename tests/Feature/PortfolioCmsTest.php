<?php

use App\Models\Client;
use App\Models\Contact;
use App\Models\ProjectCategory;
use App\Models\Projects;
use App\Models\Section;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('serves published database projects with category and search filters', function () {
    expect(Schema::hasColumn('projects', 'gallery'))->toBeFalse();
    expect(Schema::hasColumn('projects', 'cover_path'))->toBeFalse();

    $category = ProjectCategory::query()->create([
        'name' => 'Applications',
        'slug' => 'applications',
        'position' => 1,
    ]);

    Projects::query()->create([
        'project_category_id' => $category->id,
        'title' => 'Inventory Portal',
        'slug' => 'inventory-portal',
        'summary' => 'Inventory management',
        'status' => 'published',
        'position' => 1,
    ]);

    Projects::query()->create([
        'title' => 'Draft Project',
        'slug' => 'draft-project',
        'status' => 'draft',
        'position' => 2,
    ]);

    $this->get('/projects?category=applications&q=inventory')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/projects/Index')
            ->where('projects.data.0.slug', 'inventory-portal')
            ->where('selectedCategory', 'applications')
            ->where('search', 'inventory')
            ->has('projects.data', 1));
});

it('generates unique project slugs from their titles when omitted', function () {
    $user = User::factory()->create();
    $projectData = [
        'title' => 'A Great Project',
        'client' => null,
        'role' => null,
        'summary' => null,
        'body' => null,
        'tech' => [],
        'highlights' => [],
        'live_url' => null,
        'repo_url' => null,
        'completed_at' => null,
        'status' => 'published',
        'is_featured' => false,
        'position' => 1,
    ];

    $this->actingAs($user)
        ->post(route('admin.resources.store', 'projects'), $projectData)
        ->assertRedirect(route('admin.resources.index', 'projects'));

    $this->post(route('admin.resources.store', 'projects'), $projectData)
        ->assertRedirect(route('admin.resources.index', 'projects'));

    expect(Projects::query()->orderBy('id')->pluck('slug')->all())
        ->toBe(['a-great-project', 'a-great-project-2']);
});

it('validates and stores contact messages', function () {
    $invalid = [
        'name' => 'Visitor',
        'email' => 'not-an-email',
        'message' => 'I need a portfolio website.',
    ];

    $this->post('/contact', $invalid)
        ->assertSessionHasErrors('email');

    expect(Contact::query()->count())->toBe(0);

    $this->post('/contact', [
        ...$invalid,
        'email' => 'visitor@example.test',
        'phone' => '',
        'company' => '',
        'subject' => '',
        'budget' => '',
    ])->assertRedirect()
        ->assertSessionHas('success');

    $this->assertDatabaseHas('contacts', [
        'email' => 'visitor@example.test',
        'status' => 'new',
    ]);
});

it('requires authentication for CMS access and permits an authenticated resource edit', function () {
    $this->get('/admin')->assertRedirect('/login');

    $user = User::factory()->create();
    $service = Service::query()->create([
        'title' => 'Original service',
        'slug' => 'original-service',
        'icon' => 'sparkles',
        'status' => 'published',
        'position' => 1,
    ]);

    $this->actingAs($user)
        ->put("/admin/services/{$service->id}", [
            'title' => 'Updated service',
            'slug' => 'updated-service',
            'icon' => 'sparkles',
            'summary' => null,
            'body' => null,
            'features' => ['Database-driven content'],
            'is_featured' => true,
            'status' => 'published',
            'position' => 1,
        ])
        ->assertRedirect(route('admin.resources.index', 'services'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('services', [
        'id' => $service->id,
        'slug' => 'updated-service',
    ]);
});

it('allows an authenticated user to manage their profile details', function () {
    $user = User::factory()->unverified()->create([
        'name' => 'Original Name',
        'email' => 'original@example.test',
    ]);

    $this->get(route('admin.profile'))
        ->assertRedirect('/login');

    $this->actingAs($user)
        ->get(route('admin.profile'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/Profile'));

    $this->put(route('admin.profile.update'), [
        'name' => 'Updated Name',
        'email' => 'updated@example.test',
    ])->assertRedirect(route('admin.profile'))
        ->assertSessionHas('success', 'Profile updated.');

    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'name' => 'Updated Name',
        'email' => 'updated@example.test',
        'email_verified_at' => null,
    ]);
});

it('validates profile email uniqueness and verifies the current password for password changes', function () {
    $user = User::factory()->create(['email' => 'owner@example.test']);
    User::factory()->create(['email' => 'taken@example.test']);

    $this->actingAs($user)
        ->put(route('admin.profile.update'), [
            'name' => 'Owner',
            'email' => 'taken@example.test',
        ])
        ->assertSessionHasErrors('email');

    $this->put(route('admin.profile.password.update'), [
        'current_password' => 'incorrect',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertSessionHasErrors('current_password');

    $this->put(route('admin.profile.password.update'), [
        'current_password' => 'password',
        'password' => 'new-password',
        'password_confirmation' => 'not-the-same',
    ])->assertSessionHasErrors('password');

    $this->put(route('admin.profile.password.update'), [
        'current_password' => 'password',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertRedirect(route('admin.profile'))
        ->assertSessionHas('success', 'Password updated.');

    expect(Hash::check('new-password', $user->fresh()->password))->toBeTrue();
});

it('can safely seed portfolio content more than once', function () {
    $this->seed(DatabaseSeeder::class);
    $counts = [
        DB::table('sections')->count(),
        DB::table('projects')->count(),
        DB::table('services')->count(),
    ];

    $this->seed(DatabaseSeeder::class);

    expect([
        DB::table('sections')->count(),
        DB::table('projects')->count(),
        DB::table('services')->count(),
    ])->toBe($counts);
});

it('renders public pages using the portfolio records', function () {
    $this->seed(DatabaseSeeder::class);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/Home')
            ->has('sections')
            ->has('projects')
            ->has('services'));

    $this->get('/about')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/About')
            ->has('experiences')
            ->has('skills'));

    $this->get('/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/services/Index')
            ->has('services'));

    $this->get('/services/show?slug=laravel-development')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/services/Show')
            ->where('service.slug', 'laravel-development'));

    $this->get('/projects/show?slug=ideal-fibre-inventory-management')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/projects/Show')
            ->where('project.slug', 'ideal-fibre-inventory-management'));

    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('frontend/Contact')
            ->where(
                'section.config.process_steps.0',
                'Review your message and project requirements.',
            ));
});

it('stores section images on the public disk and saves their URL', function () {
    Storage::fake('public');
    $section = Section::query()->create([
        'key' => 'hero',
        'name' => 'Home hero',
        'config' => [],
    ]);

    $this->actingAs(User::factory()->create())
        ->get(route('admin.resources.create', 'sections'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('fields.6.type', 'config'));

    $this->actingAs(User::factory()->create())
        ->post(route('admin.sections.image', $section), [
            'image' => UploadedFile::fake()->image('hero.png'),
        ])
        ->assertRedirect(route('admin.resources.edit', ['sections', $section->id]))
        ->assertSessionHas('success');

    expect(Storage::disk('public')->allFiles('sections'))->toHaveCount(1)
        ->and($section->fresh()->config['image_path'])
        ->toContain('/storage/sections/');
});

it('allows admins to upload client logos for the public client section', function () {
    expect(Schema::hasColumn('clients', 'name'))->toBeFalse();

    Storage::fake('public');
    $user = User::factory()->create();
    $client = Client::query()->create([
        'enabled' => true,
        'position' => 1,
    ]);

    $this->actingAs($user)
        ->get(route('admin.resources.create', 'clients'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/ResourceForm')
            ->where('fields.0.name', 'url')
            ->has('fields', 3));

    $this->actingAs($user)
        ->post(route('admin.resources.update', ['clients', $client->id]), [
            '_method' => 'put',
            'logo' => UploadedFile::fake()->image('client-logo.png'),
            'url' => '',
            'enabled' => '1',
            'position' => '1',
        ])
        ->assertRedirect(route('admin.resources.index', 'clients'))
        ->assertSessionHas('success');

    $savedClient = $client->fresh();
    expect($savedClient->logo_path)->toContain('/storage/clients/');
    expect($savedClient->toArray())->not->toHaveKey('name');
    Storage::disk('public')->assertExists(
        str_replace('/storage/', '', (string) parse_url($savedClient->logo_path, PHP_URL_PATH)),
    );

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('clients.0.logo_path', $savedClient->logo_path)
            ->missing('clients.0.name'));
});

it('allows admins to configure site branding and footer social links', function () {
    Storage::fake('public');
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/admin/settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/SiteSettings')
            ->where('settings.logo_url', null)
            ->where('settings.footer_name', null)
            ->where('settings.email', null)
            ->where('settings.phone', null)
            ->where('settings.location', null)
            ->where('settings.cv_url', null)
            ->where('settings.social_links', []));

    $this->actingAs($user)
        ->post(route('admin.settings.update'), [
            '_method' => 'put',
            'social_links' => null,
        ])
        ->assertSessionHasErrors('social_links');

    $this->actingAs($user)
        ->post(route('admin.settings.update'), [
            '_method' => 'put',
            'cv' => UploadedFile::fake()->create('cv.txt', 10, 'text/plain'),
        ])
        ->assertSessionHasErrors('cv');

    $this->actingAs($user)
        ->post(route('admin.settings.update'), [
            '_method' => 'put',
            'logo' => UploadedFile::fake()->image('logo.png'),
            'favicon' => UploadedFile::fake()->image('favicon.png'),
            'cv' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
            'footer_name' => 'Alex Example',
            'footer_profession' => 'Full-stack Developer',
            'email' => 'alex@example.com',
            'phone' => '01678174522',
            'location' => 'Dhaka, Bangladesh',
            'social_links' => [
                [
                    'platform' => 'github',
                    'url' => 'https://github.com/example',
                    'in_footer' => '1',
                ],
                [
                    'platform' => 'linkedin',
                    'url' => 'https://linkedin.com/in/example',
                    'in_footer' => '0',
                ],
                [
                    'platform' => 'facebook',
                    'url' => 'https://facebook.com/example',
                    'in_footer' => '1',
                ],
                [
                    'platform' => 'whatsapp',
                    'url' => 'https://wa.me/8801700000000',
                    'in_footer' => '1',
                ],
                [
                    'platform' => 'instagram',
                    'url' => 'https://instagram.com/example',
                    'in_footer' => '1',
                ],
            ],
        ])
        ->assertRedirect(route('admin.settings'))
        ->assertSessionHas('success');

    $settings = SiteSetting::query()->firstOrFail();
    Storage::disk('public')->assertExists($settings->logo_path);
    Storage::disk('public')->assertExists($settings->favicon_path);
    Storage::disk('public')->assertExists($settings->cv_path);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('siteSettings.logo_url', Storage::disk('public')->url($settings->logo_path))
            ->where('siteSettings.favicon_url', Storage::disk('public')->url($settings->favicon_path))
            ->where('siteSettings.cv_url', Storage::disk('public')->url($settings->cv_path))
            ->where('siteSettings.footer_name', 'Alex Example')
            ->where('siteSettings.footer_profession', 'Full-stack Developer')
            ->where('siteSettings.email', 'alex@example.com')
            ->where('siteSettings.phone', '01678174522')
            ->where('siteSettings.location', 'Dhaka, Bangladesh')
            ->where('siteSettings.social_links.0.platform', 'github')
            ->where('siteSettings.social_links.0.in_footer', true)
            ->where('siteSettings.social_links.1.in_footer', false)
            ->where('siteSettings.social_links.2.platform', 'facebook')
            ->where('siteSettings.social_links.3.platform', 'whatsapp')
            ->where('siteSettings.social_links.4.platform', 'instagram'));

    $this->actingAs($user)
        ->post(route('admin.settings.update'), [
            '_method' => 'put',
            'social_links' => [],
        ])
        ->assertRedirect(route('admin.settings'));

    expect($settings->fresh()->social_links)->toBe([]);
});

it('maps existing named social links to their icon platforms', function () {
    $settings = SiteSetting::query()->create([
        'social_links' => [
            [
                'label' => 'WhatsApp',
                'url' => 'https://wa.me/8801700000000',
                'in_footer' => true,
            ],
        ],
    ]);

    expect($settings->toPublicArray()['social_links'])->toBe([
        [
            'platform' => 'whatsapp',
            'url' => 'https://wa.me/8801700000000',
            'in_footer' => true,
        ],
    ]);
});
