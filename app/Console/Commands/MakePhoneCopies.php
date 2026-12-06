<?php

namespace App\Console\Commands;

use App\Models\Media;
use App\Support\PostImage;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

#[Signature('media:phone-copies')]
#[Description('Make the smaller copies phones load for pictures uploaded before they were made')]
class MakePhoneCopies extends Command
{
    /**
     * Execute the console command. Running it again makes only what is missing.
     */
    public function handle(): int
    {
        $disk = Storage::disk('public');
        $made = 0;

        Media::query()->where('path', 'like', '%.jpg')->lazyById()->each(function (Media $media) use ($disk, &$made) {
            if ($disk->exists($media->path) && $disk->missing(PostImage::phonePath($media->path))) {
                PostImage::storePhoneCopy($media->path);
                $made++;
            }
        });

        $this->info("{$made} phone copies made.");

        return self::SUCCESS;
    }
}
