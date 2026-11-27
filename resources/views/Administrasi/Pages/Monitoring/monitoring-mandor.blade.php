<x-admin-layout>
    <x-slot name="title">Monitoring Mandor | FR Academy</x-slot>
    <x-slot name="header">Monitoring Mandor | FR Academy</x-slot>

    <meta name="csrf-token" content="{{ csrf_token() }}">
    @viteReactRefresh
    @vite('resources/views/Administrasi/Pages/Monitoring/MonitoringMandor.jsx')
    <div id="monitoring-mandor-root"></div>
</x-admin-layout>
