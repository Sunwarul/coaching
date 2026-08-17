<script setup>
import Password from 'primevue/password';
import Button from 'primevue/button';
import { useForm } from '@inertiajs/vue3';
import { ref } from 'vue';

const passwordInput = ref(null);
const currentPasswordInput = ref(null);

const form = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
});

const updatePassword = () => {
    form.put(route('password.update'), {
        preserveScroll: true,
        onSuccess: () => form.reset(),
        onError: () => {
            if (form.errors.password) {
                form.reset('password', 'password_confirmation');
                passwordInput.value.focus();
            }
            if (form.errors.current_password) {
                form.reset('current_password');
                currentPasswordInput.value.focus();
            }
        },
    });
};
</script>

<template>
    <section>
        <header>
            <h2 class="text-lg font-medium text-slate-900">
                Update Password
            </h2>

            <p class="mt-1 text-sm text-slate-600">
                Ensure your account is using a long, random password to stay
                secure.
            </p>
        </header>

        <form @submit.prevent="updatePassword" class="mt-6 flex flex-col gap-4">
            <div class="flex flex-col gap-2">
                <label for="current_password" class="font-medium text-slate-700 text-sm">Current Password</label>
                <Password
                    id="current_password"
                    ref="currentPasswordInput"
                    v-model="form.current_password"
                    class="w-full"
                    autocomplete="current-password"
                    toggleMask
                    inputClass="w-full"
                />
                <small v-if="form.errors.current_password" class="text-red-500">{{ form.errors.current_password }}</small>
            </div>

            <div class="flex flex-col gap-2">
                <label for="password" class="font-medium text-slate-700 text-sm">New Password</label>
                <Password
                    id="password"
                    ref="passwordInput"
                    v-model="form.password"
                    class="w-full"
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
                    autocomplete="new-password"
                    toggleMask
                    :feedback="false"
                    inputClass="w-full"
                />
                <small v-if="form.errors.password_confirmation" class="text-red-500">{{ form.errors.password_confirmation }}</small>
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

<style>
.p-password-input {
    width: 100%;
}
</style>