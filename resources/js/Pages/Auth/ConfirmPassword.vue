<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import { Head, useForm } from '@inertiajs/vue3';
import Password from 'primevue/password';
import Button from 'primevue/button';

const form = useForm({
    password: '',
});

const submit = () => {
    form.post(route('password.confirm'), {
        onFinish: () => form.reset(),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Confirm Password" />

        <div class="mb-4 text-sm text-slate-600">
            This is a secure area of the application. Please confirm your
            password before continuing.
        </div>

        <form @submit.prevent="submit" class="flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <label for="password" class="font-medium text-slate-700 text-sm">Password</label>
                <Password
                    id="password"
                    v-model="form.password"
                    class="w-full"
                    placeholder="Enter your password"
                    required
                    autocomplete="current-password"
                    autofocus
                    toggleMask
                    inputClass="w-full"
                />
                <small v-if="form.errors.password" class="text-red-500">{{ form.errors.password }}</small>
            </div>

            <div class="flex justify-end mt-2">
                <Button
                    type="submit"
                    label="Confirm"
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