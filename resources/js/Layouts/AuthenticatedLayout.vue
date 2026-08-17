<script setup>
import { ref } from 'vue';
import ApplicationLogo from '@/Components/ApplicationLogo.vue';
import { Link } from '@inertiajs/vue3';
import Menubar from 'primevue/menubar';
import Avatar from 'primevue/avatar';
import Menu from 'primevue/menu';
import Button from 'primevue/button';

const showingNavigationDropdown = ref(false);

const userMenu = ref();

const userMenuItems = ref([
    {
        label: 'Profile',
        icon: 'pi pi-user',
        command: () => {
            window.location.href = route('profile.edit');
        }
    },
    {
        label: 'Logout',
        icon: 'pi pi-sign-out',
        command: () => {
            window.location.href = route('logout');
        }
    }
]);

const navigationItems = ref([
    {
        label: 'Dashboard',
        icon: 'pi pi-home',
        url: route('dashboard')
    }
]);
</script>

<template>
    <div class="min-h-screen bg-slate-100">
        <Menubar :model="navigationItems" class="border-0 rounded-none bg-white shadow-md">
            <template #start>
                <Link :href="route('dashboard')" class="flex items-center gap-2 mr-4">
                    <i class="pi pi-book text-2xl text-indigo-500"></i>
                    <span class="text-xl font-bold text-slate-800">Coaching MIS</span>
                </Link>
            </template>
            <template #end>
                <div class="flex items-center gap-3">
                    <span class="text-sm text-slate-600">{{ $page.props.auth.user.name }}</span>
                    <Menu ref="userMenu" :model="userMenuItems" :popup="true" />
                    <Button 
                        icon="pi pi-user" 
                        text 
                        rounded 
                        severity="secondary"
                        @click="userMenu.toggle($event)"
                    />
                </div>
            </template>
        </Menubar>

        <!-- Page Heading -->
        <header class="bg-white shadow" v-if="$slots.header">
            <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <slot name="header" />
            </div>
        </header>

        <!-- Page Content -->
        <main>
            <slot />
        </main>
    </div>
</template>