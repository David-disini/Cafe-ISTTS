<?php

namespace App\Http\Controllers;

use App\Models\Membership;
use App\Models\Menu;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function homepage(): Response
    {
        $totalUser = User::where('role', 'customer')->count();
        $member = Membership::all()->count();
        $totalMenu = Menu::all()->count();
        $user = User::where('role', 'customer')->get();
        return Inertia::render('admin/homepage', compact('totalUser', 'member', 'totalMenu', 'user'));
    }
}
