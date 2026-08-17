<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import { Head, useForm } from '@inertiajs/vue3';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';

const props = defineProps({
    email: {
        type: String,
        required: true,
    },
    token: {
        type: String,
        required: true,
    },
});

const form = useForm({
    token: props.token,
    email: props.email,
    password: '',
    password_confirmation: '',
});

const submit = () => {
    form.post(route('password.store'), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Reset Password" />

        <form @submit.prevent="submit" class="flex flex-col gap-4">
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
                    placeholder="Enter new password"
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
                    placeholder="Confirm new password"
                    required
                    autocomplete="new-password"
                    toggleMask
                    inputClass="w-full"
                    :feedback="false"
                />
                <small v-if="form.errors.password_confirmation" class="text-red-500">{{ form.errors.password_confirmation }}</small>
            </div>

            <div class="flex items-center justify-end mt-2">
                <Button
                    type="submit"
                    label="Reset Password"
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