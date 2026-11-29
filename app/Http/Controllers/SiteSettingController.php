<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingController extends Controller
{
    public function edit(): Response
    {
        $settings = SiteSetting::query()->find(1);

        return Inertia::render('admin/SiteSettings', [
            'settings' => $settings?->toPublicArray() ?? SiteSetting::publicDefaults(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'favicon' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'cv' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
            'footer_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'footer_profession' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'location' => ['sometimes', 'nullable', 'string', 'max:255'],
            'social_links' => ['sometimes', 'array', 'max:20'],
            'social_links.*.platform' => [
                'required',
                'string',
                Rule::in([
                    'github',
                    'facebook',
                    'linkedin',
                    'whatsapp',
                    'x',
                    'twitter',
                    'messenger',
                    'instagram',
                    'dribbble',
                    'youtube',
                    'website',
                ]),
            ],
            'social_links.*.url' => ['required', 'url:http,https', 'max:2048'],
            'social_links.*.in_footer' => ['required', 'boolean'],
        ]);

        $settings = SiteSetting::query()->find(1) ?? SiteSetting::query()->firstOrCreate([]);
        $previousPaths = [];

        foreach (['logo', 'favicon'] as $field) {
            $file = $request->file($field);
            if ($file === null) {
                continue;
            }

            $path = $file->store('site', 'public');
            if ($path === false) {
                throw new \RuntimeException("The site {$field} could not be stored.");
            }

            $pathField = "{$field}_path";
            $previousPath = $settings->getAttribute($pathField);
            if (is_string($previousPath)) {
                $previousPaths[] = $previousPath;
            }

            $settings->setAttribute($pathField, $path);
        }

        $cv = $request->file('cv');
        if ($cv !== null) {
            $path = $cv->store('site/cvs', 'public');
            if ($path === false) {
                throw new \RuntimeException('The CV could not be stored.');
            }

            if (is_string($settings->cv_path)) {
                $previousPaths[] = $settings->cv_path;
            }

            $settings->cv_path = $path;
        }

        $settings->social_links = array_map(
            static fn (array $link): array => [
                'platform' => (string) $link['platform'],
                'url' => (string) $link['url'],
                'in_footer' => (bool) $link['in_footer'],
            ],
            $validated['social_links'] ?? [],
        );
        foreach (['footer_name', 'footer_profession', 'email', 'phone', 'location'] as $field) {
            if (array_key_exists($field, $validated)) {
                $settings->setAttribute($field, $validated[$field]);
            }
        }
        $settings->save();

        foreach ($previousPaths as $path) {
            Storage::disk('public')->delete($path);
        }

        return to_route('admin.settings')
            ->with('success', 'Site settings updated.');
    }
}
