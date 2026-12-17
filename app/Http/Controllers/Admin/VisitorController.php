<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\VisitorStats;
use Inertia\Inertia;
use Inertia\Response;

class VisitorController extends Controller
{
    /**
     * Display how many people are using the site.
     */
    public function __invoke(): Response
    {
        return Inertia::render('Admin/Visitors', [
            'summary' => VisitorStats::summary(),
            'daily' => VisitorStats::daily(),
            'online' => VisitorStats::membersOnline(),
            'topPages' => VisitorStats::topPages(),
            'onlineMinutes' => VisitorStats::ONLINE_MINUTES,
        ]);
    }
}
