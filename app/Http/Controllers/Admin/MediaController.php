<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Media;
use App\Support\GalleryUploads;
use App\Support\MediaLibrary;
use App\Support\PostImage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The media library: every picture uploaded for the public site, ready to be
 * picked again for any section.
 */
class MediaController extends Controller
{
    private const MAX_UPLOADS = 12;

    /**
     * Display the library.
     */
    public function index(Request $request): Response
    {
        $this->authorizeLibrary($request);

        $gallery = GalleryUploads::departmentFor($request->user());

        return Inertia::render('Admin/Media', [
            'search' => $request->string('search')->toString(),
            'gallery' => $gallery ? [
                'department' => $gallery->name,
                'services' => GalleryUploads::services($gallery),
                'events' => GalleryUploads::events($gallery),
            ] : null,
            'media' => $this->library($request, 40)->through(fn (Media $media) => [
                ...$media->toCard(),
                'size' => $media->size,
                'uploaded_by' => $media->uploader?->full_name,
                'uploaded_on' => $media->created_at->format('j M Y'),
            ]),
        ]);
    }

    /**
     * Pictures for the "choose from library" window in other forms.
     */
    public function picker(Request $request): JsonResponse
    {
        $this->authorizeLibrary($request);

        return response()->json($this->library($request, 30)->through(fn (Media $media) => $media->toCard()));
    }

    /**
     * Where a picture is used, shown before it can be deleted, and when an
     * unused one will be cleared away.
     */
    public function show(Request $request, Media $media): JsonResponse
    {
        $this->authorizeLibrary($request);

        return response()->json([
            'usages' => MediaLibrary::usages($media->path),
            'deletes_on' => MediaLibrary::deletesOn($media),
        ]);
    }

    /**
     * Add pictures to the library and, when asked, to the department's
     * gallery for the service or event they were taken at.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorizeLibrary($request);

        $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:'.self::MAX_UPLOADS],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
            'add_to_gallery' => ['boolean'],
        ], ['images.max' => 'Upload up to '.self::MAX_UPLOADS.' pictures at a time.']);

        $gallery = $request->boolean('add_to_gallery') ? $this->gallery($request) : null;
        $occasion = $gallery ? GalleryUploads::validateOccasion($request, $gallery) : null;

        foreach ($request->file('images') as $file) {
            $path = PostImage::store($file);

            if ($gallery) {
                $gallery->images()->create([...$occasion, 'image' => $path, 'uploaded_by' => $request->user()->id]);
            }
        }

        return back()->with('success', $gallery ? 'Pictures added to the library and the gallery.' : 'Pictures added to the library.');
    }

    /**
     * Put a picture already in the library into the department's gallery,
     * sharing the same file.
     */
    public function addToGallery(Request $request, Media $media): RedirectResponse
    {
        $this->authorizeLibrary($request);

        $gallery = $this->gallery($request);

        if ($gallery->images()->where('image', $media->path)->exists()) {
            throw ValidationException::withMessages(['gallery' => 'This picture is already in the gallery.']);
        }

        $gallery->images()->create([
            ...GalleryUploads::validateOccasion($request, $gallery),
            'image' => $media->path,
            'uploaded_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Picture added to the gallery.');
    }

    /**
     * Delete a picture nothing on the site uses any more.
     */
    public function destroy(Request $request, Media $media): RedirectResponse
    {
        $this->authorizeLibrary($request);

        $usages = MediaLibrary::usages($media->path);

        if ($usages !== []) {
            throw ValidationException::withMessages([
                'media' => 'This picture is still used in: '.implode(', ', $usages).'. Change those first.',
            ]);
        }

        PostImage::delete($media->path);
        $media->delete();

        return back()->with('success', 'Picture deleted.');
    }

    /**
     * @return LengthAwarePaginator<int, Media>
     */
    private function library(Request $request, int $perPage): LengthAwarePaginator
    {
        $search = trim($request->string('search')->toString());

        return Media::with('uploader:id,full_name')
            ->when($search !== '', fn (Builder $media) => $media->where('name', 'like', '%'.addcslashes($search, '%_\\').'%'))
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * The department whose gallery this person may add pictures to.
     */
    private function gallery(Request $request): Department
    {
        return GalleryUploads::departmentFor($request->user()) ?? abort(403);
    }

    private function authorizeLibrary(Request $request): void
    {
        abort_unless(MediaLibrary::canUse($request->user()), 403);
    }
}
