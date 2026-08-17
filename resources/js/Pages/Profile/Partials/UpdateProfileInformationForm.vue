<script setup>
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import { Link, useForm, usePage } from '@inertiajs/vue3';
import Message from 'primevue/message';

defineProps({
    mustVerifyEmail: {
        type: Boolean,
    },
    status: {
        type: String,
    },
});

const user = usePage().props.auth.user;

const form = useForm({
    name: user.name,
    email: user.email,
});
</script>

<template>
    <section>
        <header>
            <h2 class="text-lg font-medium text-slate-900">
                Profile Information
            </h2>

            <p class="mt-1 text-sm text-slate-600">
                Update your account's profile information and email address.
            </p>
        </header>

        <form @submit.prevent="form.patch(route('profile.update'))" class="mt-6 flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <label for="name" class="font-medium text-slate-700 text-sm">Name</label>
                <InputText
                    id="name"
                    type="text"
                    v-model="form.name"
                    class="w-full"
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
                    required
                    autocomplete="username"
                />
                <small v-if="form.errors.email" class="text-red-500">{{ form.errors.email }}</small>
            </div>

            <div v-if="mustVerifyEmail && user.email_verified_at === null">
                <Message severity="warn" class="mb-2">
                    <span class="text-sm">Your email address is unverified.</span>
                    <Link
                        :href="route('verification.send')"
                        method="post"
                        as="button"
                        class="ml-2 text-sm text-indigo-500 hover:text-indigo-700 underline"
                    >
                        Click here to re-send the verification email.
                    </Link>
                </Message>

                <div v-show="status === 'verification-link-sent'" class="mt-2">
                    <Message severity="success">A new verification link has been sent to your email address.</Message>
                </div>
            </div>

            <div class="flex items-center gap-4">
                <Button
                    type="submit"
                    label="Save"
                    :loading="form.processing"
                    class="bg-indigo-500 border-indigo-500 hover:bg-indigo-600 hover:border-indigo-600"
                />

                <Transition
                    enter-active-class="transition ease-in-out"
                    enter-from-class="opacity-0"
                    leave-active-class="transition ease-in-out"
                    leave-to-class="opacity-0"
                >
                    <p v-if="form.recentlySuccessful" class="text-sm text-slate-600">
                        Saved.
                    </p>
                </Transition>
            </div>
        </form>
    </section>
</template>