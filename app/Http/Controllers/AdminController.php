<?php

namespace App\Http\Controllers;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function homepage(): Response
    {
        $totalUser = User::where('role', 'customer')->count();
        return Inertia::render('admin/homepage', compact('totalUser'));
    }
}
