<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';
import Checkbox from 'primevue/checkbox';
import Message from 'primevue/message';

defineProps({
    canResetPassword: {
        type: Boolean,
    },
    status: {
        type: String,
    },
});

const form = useForm({
    email: '',
    password: '',
    remember: false,
});

const submit = () => {
    form.post(route('login'), {
        onFinish: () => form.reset('password'),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Log in" />

        <div v-if="status" class="mb-4">
            <Message severity="success">{{ status }}</Message>
        </div>

        <form @submit.prevent="submit" class="flex flex-col gap-5">
            <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-slate-700 text-sm">Email</label>
                <InputText
                    id="email"
                    type="email"
                    v-model="form.email"
                    class="w-full"
                    placeholder="Enter your email"
                    required
                    autofocus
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
                    placeholder="Enter your password"
                    required
                    autocomplete="current-password"
                    :feedback="false"
                    toggleMask
                    inputClass="w-full"
                />
                <small v-if="form.errors.password" class="text-red-500">{{ form.errors.password }}</small>
            </div>

            <div class="flex items-center gap-2">
                <Checkbox v-model="form.remember" :binary="true" inputId="remember" />
                <label for="remember" class="text-sm text-slate-600">Remember me</label>
            </div>

            <div class="flex items-center justify-between mt-2">
                <Link
                    v-if="canResetPassword"
                    :href="route('password.request')"
                    class="text-sm text-slate-600 hover:text-indigo-500"
                >
                    Forgot your password?
                </Link>

                <Button
                    type="submit"
                    label="Log in"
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