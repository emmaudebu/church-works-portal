<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\MailSettings;
use App\Support\Settings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Lets an approver approve someone straight from the new registration email,
 * without logging in. The signed link only opens a page; approving takes a tap,
 * so mail scanners that open links can't approve anyone.
 */
class ApproveRegistrationController extends Controller
{
    /**
     * Show the person who registered, ready to approve.
     */
    public function show(Request $request, User $member): Response
    {
        $approver = $this->approver($request, $member);

        return Inertia::render('Auth/ApproveRegistration', [
            'church' => Settings::churchHeading(),
            'approver' => $approver?->firstName(),
            'member' => $approver ? $this->details($member) : null,
            'action' => $request->fullUrl(),
            'emailsApproval' => MailSettings::sends('account_approved'),
        ]);
    }

    /**
     * Approve the person, if they are still waiting.
     */
    public function store(Request $request, User $member): RedirectResponse
    {
        abort_unless($this->approver($request, $member), 403);

        if ($member->status !== 'pending') {
            return redirect()->to($request->fullUrl());
        }

        $member->approve();

        return redirect()->to($request->fullUrl())->with('success', "{$member->full_name} is approved.");
    }

    /**
     * The passport photo on the approve page, through its own short-lived link.
     */
    public function photo(User $member): StreamedResponse
    {
        abort_unless($member->photo && Storage::disk('local')->exists($member->photo), 404);

        return Storage::disk('local')->response($member->photo, headers: [
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    /**
     * The person the link was sent to, while the link is valid and they may
     * still approve the person who registered.
     */
    private function approver(Request $request, User $member): ?User
    {
        if (! $request->hasValidSignature()) {
            return null;
        }

        $approver = User::find($request->integer('by'));

        return $approver?->isActive() && $approver->isAdmin() && $approver->canManage($member) ? $approver : null;
    }

    /**
     * @return array{full_name: string, member_id: ?string, status: string, department: ?string, unit: ?string, phone: ?string, email: ?string, registered_at: string, photo_url: ?string, profile_url: string}
     */
    private function details(User $member): array
    {
        return [
            'full_name' => $member->full_name,
            'member_id' => $member->member_id,
            'status' => $member->status,
            'department' => $member->department?->name,
            'unit' => $member->unit,
            'phone' => $member->phone,
            'email' => $member->email,
            'registered_at' => $member->created_at->format('j M Y, g:i A'),
            'photo_url' => $member->photo
                ? URL::temporarySignedRoute('register.approve.photo', now()->addHour(), $member)
                : null,
            'profile_url' => route('admin.members.show', $member),
        ];
    }
}
