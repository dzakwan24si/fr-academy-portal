<x-admin-layout>
    <x-slot name="title">Database Mandor | FR Academy</x-slot>
    <x-slot name="header">Database Mandor | FR Academy</x-slot>

    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/views/Administrasi/Pages/Monitoring/Mandor.jsx')
    <div id="mandor-root"></div>
</x-admin-layout>
