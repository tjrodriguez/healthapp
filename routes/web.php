<?php

use Illuminate\Support\Facades\Route;

// Catch-all route for React Router (excluding api routes)
Route::get('/{any}', function () {
    return view('welcome');
})->where('any', '^(?!api).*$');
