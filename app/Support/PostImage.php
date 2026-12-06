<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class PostImage
{
    private const MAX_WIDTH = 1600;

    /** Phones load a copy this wide in place of the full picture. */
    private const PHONE_WIDTH = 800;

    /**
     * Resize and re-encode a picture on the public disk, make its copy for
     * phones and add it to the media library.
     */
    public static function store(UploadedFile $file, string $directory = 'posts'): string
    {
        $encoded = ImageManager::usingDriver(Driver::class)
            ->decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: self::MAX_WIDTH)
            ->encodeUsingMediaType('image/jpeg', quality: 82);

        $path = $directory.'/'.Str::uuid().'.jpg';

        Storage::disk('public')->put($path, (string) $encoded);

        self::storePhoneCopy($path);

        MediaLibrary::register($path, $file);

        return $path;
    }

    /**
     * Where the copy for phones sits: "posts/abc.jpg" has "posts/abc-800.webp".
     */
    public static function phonePath(string $path): string
    {
        return preg_replace('/\.jpg$/', '-'.self::PHONE_WIDTH.'.webp', $path);
    }

    public static function isPhoneCopy(string $path): bool
    {
        return str_ends_with($path, '-'.self::PHONE_WIDTH.'.webp');
    }

    /**
     * Make the smaller copy phones load for a JPEG picture on the public disk.
     */
    public static function storePhoneCopy(string $path): void
    {
        if (! str_ends_with($path, '.jpg')) {
            return;
        }

        $disk = Storage::disk('public');

        $encoded = ImageManager::usingDriver(Driver::class)
            ->decodePath($disk->path($path))
            ->scaleDown(width: self::PHONE_WIDTH)
            ->encodeUsingMediaType('image/webp', quality: 78);

        $disk->put(self::phonePath($path), (string) $encoded);
    }

    /**
     * Delete a picture together with its copy for phones.
     */
    public static function delete(string $path): void
    {
        Storage::disk('public')->delete(array_unique([$path, self::phonePath($path)]));
    }
}
