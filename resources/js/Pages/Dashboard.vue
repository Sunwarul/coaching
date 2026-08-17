<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head } from '@inertiajs/vue3';
import Card from 'primevue/card';
import Chart from 'primevue/chart';

defineProps({
    canLogin: {
        type: Boolean,
    },
    canRegister: {
        type: Boolean,
    },
    laravelVersion: {
        type: String,
        required: true,
    },
    phpVersion: {
        type: String,
        required: true,
    },
});
</script>

<template>
    <Head title="Dashboard" />

    <AuthenticatedLayout>
        <template #header>
            <h2 class="text-xl font-semibold leading-tight text-slate-800">
                Dashboard
            </h2>
        </template>

        <div class="py-8">
            <div class="mx-auto max-w-7xl sm:px-6 lg:px-8">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <Card class="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        <template #content>
                            <div class="flex items-center gap-4">
                                <i class="pi pi-users text-3xl"></i>
                                <div>
                                    <span class="text-sm opacity-90">Total Students</span>
                                    <span class="block text-2xl font-bold">150</span>
                                </div>
                            </div>
                        </template>
                    </Card>
                    
                    <Card class="bg-gradient-to-br from-cyan-400 to-teal-500 text-white">
                        <template #content>
                            <div class="flex items-center gap-4">
                                <i class="pi pi-calendar text-3xl"></i>
                                <div>
                                    <span class="text-sm opacity-90">Total Batches</span>
                                    <span class="block text-2xl font-bold">25</span>
                                </div>
                            </div>
                        </template>
                    </Card>
                    
                    <Card class="bg-gradient-to-br from-emerald-400 to-green-500 text-white">
                        <template #content>
                            <div class="flex items-center gap-4">
                                <i class="pi pi-wallet text-3xl"></i>
                                <div>
                                    <span class="text-sm opacity-90">Monthly Collection</span>
                                    <span class="block text-2xl font-bold">৳ 250,000</span>
                                </div>
                            </div>
                        </template>
                    </Card>
                    
                    <Card class="bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        <template #content>
                            <div class="flex items-center gap-4">
                                <i class="pi pi-chart-line text-3xl"></i>
                                <div>
                                    <span class="text-sm opacity-90">Net Income</span>
                                    <span class="block text-2xl font-bold">৳ 85,000</span>
                                </div>
                            </div>
                        </template>
                    </Card>
                </div>

                <Card>
                    <template #content>
                        <div class="text-center py-8">
                            <i class="pi pi-check-circle text-5xl text-emerald-500 mb-4"></i>
                            <p class="text-xl text-slate-700 font-medium">You're logged in to Coaching MIS!</p>
                            <p class="text-sm text-slate-500 mt-2">Laravel v{{ laravelVersion }} (PHP v{{ phpVersion }})</p>
                        </div>
                    </template>
                </Card>
            </div>
        </div>
    </AuthenticatedLayout>
</template>