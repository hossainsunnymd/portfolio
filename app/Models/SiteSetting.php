<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * @property string|null $logo_path
 * @property string|null $favicon_path
 * @property string|null $cv_path
 * @property string|null $footer_name
 * @property string|null $footer_profession
 * @property string|null $email
 * @property string|null $phone
 * @property string|null $location
 * @property array<int, array<string, mixed>>|null $social_links
 */
class SiteSetting extends Model
{
    protected $fillable = [
        'logo_path',
        'favicon_path',
        'footer_name',
        'footer_profession',
        'email',
        'phone',
        'location',
        'social_links',
    ];

    protected function casts(): array
    {
        return [
            'social_links' => 'array',
        ];
    }

    /**
     * @return array{
     *     logo_url: string|null,
     *     favicon_url: string|null,
     *     cv_url: string|null,
     *     footer_name: string|null,
     *     footer_profession: string|null,
     *     email: string|null,
     *     phone: string|null,
     *     location: string|null,
     *     social_links: array<int, array{
     *         platform: 'github'|'facebook'|'linkedin'|'whatsapp'|'x'|'twitter'|'messenger'|'instagram'|'dribbble'|'youtube'|'website',
     *         url: string,
     *         in_footer: bool
     *     }>
     * }
     */
    public function toPublicArray(): array
    {
        return [
            'logo_url' => $this->logo_path
                ? Storage::disk('public')->url($this->logo_path)
                : null,
            'favicon_url' => $this->favicon_path
                ? Storage::disk('public')->url($this->favicon_path)
                : null,
            'cv_url' => $this->cv_path
                ? Storage::disk('public')->url($this->cv_path)
                : null,
            'footer_name' => $this->footer_name,
            'footer_profession' => $this->footer_profession,
            'email' => $this->email,
            'phone' => $this->phone,
            'location' => $this->location,
            'social_links' => $this->publicSocialLinks(),
        ];
    }

    /**
     * @return array<int, array{
     *     platform: 'github'|'facebook'|'linkedin'|'whatsapp'|'x'|'twitter'|'messenger'|'instagram'|'dribbble'|'youtube'|'website',
     *     url: string,
     *     in_footer: bool
     * }>
     */
    private function publicSocialLinks(): array
    {
        $links = [];

        foreach ($this->social_links ?? [] as $link) {
            $url = $link['url'] ?? null;
            if (! is_string($url) || $url === '') {
                continue;
            }

            $platform = $link['platform'] ?? null;
            if (! in_array($platform, [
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
            ], true)) {
                $legacyLabel = $link['label'] ?? null;
                $platform = match (is_string($legacyLabel) ? strtolower(trim($legacyLabel)) : '') {
                    'github' => 'github',
                    'facebook' => 'facebook',
                    'linkedin', 'linked in' => 'linkedin',
                    'whatsapp', 'whats app', 'whats-app' => 'whatsapp',
                    'x', 'twitter' => 'twitter',
                    'messenger' => 'messenger',
                    'instagram' => 'instagram',
                    'dribbble' => 'dribbble',
                    'youtube' => 'youtube',
                    default => 'website',
                };
            }

            $links[] = [
                'platform' => $platform,
                'url' => $url,
                'in_footer' => (bool) ($link['in_footer'] ?? false),
            ];
        }

        return $links;
    }

    /**
     * @return array{
     *     logo_url: null,
     *     favicon_url: null,
     *     cv_url: null,
     *     footer_name: null,
     *     footer_profession: null,
     *     email: null,
     *     phone: null,
     *     location: null,
     *     social_links: list<never>
     * }
     */
    public static function publicDefaults(): array
    {
        return [
            'logo_url' => null,
            'favicon_url' => null,
            'cv_url' => null,
            'footer_name' => null,
            'footer_profession' => null,
            'email' => null,
            'phone' => null,
            'location' => null,
            'social_links' => [],
        ];
    }
}
