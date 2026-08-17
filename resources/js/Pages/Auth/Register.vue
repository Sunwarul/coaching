<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';

const form = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
});

const submit = () => {
    form.post(route('register'), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Register" />

        <form @submit.prevent="submit" class="flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <label for="name" class="font-medium text-slate-700 text-sm">Name</label>
                <InputText
                    id="name"
                    type="text"
                    v-model="form.name"
                    class="w-full"
                    placeholder="Enter your name"
                    required
                    autofocus
                    autocomplete="name"
                />
                <small v-if="form.errors.name" class="text-red-500">{{ form.errors.name }}</small>
            </div>

            <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-slate-700 text-sm">Email</label>
                <InputText
                    id="email"
                    type="email"
                    v-model="form.email"
                    class="w-full"
                    placeholder="Enter your email"
                    required
                    autocomplete="username"
                />
                <small v-if="form.errors.email" class="text-red-500">{{ form.errors.email }}</small>
            </div>

            <div class="flex flex-col gap-2">
                <label for="password" class="font-medium text-slate-700 text-sm">Password</label>
                <Password
                    id="password"
                    v-model="form.password"
                    class="w-full"
                    placeholder="Enter password"
                    required
                    autocomplete="new-password"
                    toggleMask
                    inputClass="w-full"
                />
                <small v-if="form.errors.password" class="text-red-500">{{ form.errors.password }}</small>
            </div>

            <div class="flex flex-col gap-2">
                <label for="password_confirmation" class="font-medium text-slate-700 text-sm">Confirm Password</label>
                <Password
                    id="password_confirmation"
                    v-model="form.password_confirmation"
                    class="w-full"
                    placeholder="Confirm password"
                    required
                    autocomplete="new-password"
                    toggleMask
                    inputClass="w-full"
                    :feedback="false"
                />
                <small v-if="form.errors.password_confirmation" class="text-red-500">{{ form.errors.password_confirmation }}</small>
            </div>

            <div class="flex items-center justify-between mt-2">
                <Link
                    :href="route('login')"
                    class="text-sm text-slate-600 hover:text-indigo-500"
                >
                    Already registered?
                </Link>

                <Button
                    type="submit"
                    label="Register"
                    :loading="form.processing"
                    class="bg-indigo-500 border-indigo-500 hover:bg-indigo-600 hover:border-indigo-600"
                />
            </div>
        </form>
    </GuestLayout>
</template>

<style>
.p-password-input {
    width: 100%;
}
</style>