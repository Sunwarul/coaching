<script setup>
import Button from 'primevue/button';
import Dialog from 'primevue/dialog';
import Password from 'primevue/password';
import { useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';

const confirmingUserDeletion = ref(false);
const passwordInput = ref(null);

const form = useForm({
    password: '',
});

const confirmUserDeletion = () => {
    confirmingUserDeletion.value = true;

    nextTick(() => passwordInput.value.focus());
};

const deleteUser = () => {
    form.delete(route('profile.destroy'), {
        preserveScroll: true,
        onSuccess: () => closeModal(),
        onError: () => passwordInput.value.focus(),
        onFinish: () => form.reset(),
    });
};

const closeModal = () => {
    confirmingUserDeletion.value = false;

    form.clearErrors();
    form.reset();
};
</script>

<template>
    <section class="flex flex-col gap-4">
        <header>
            <h2 class="text-lg font-medium text-slate-900">
                Delete Account
            </h2>

            <p class="mt-1 text-sm text-slate-600">
                Once your account is deleted, all of its resources and data will
                be permanently deleted. Before deleting your account, please
                download any data or information that you wish to retain.
            </p>
        </header>

        <Button 
            label="Delete Account" 
            severity="danger" 
            @click="confirmUserDeletion" 
        />

        <Dialog 
            v-model:visible="confirmingUserDeletion" 
            header="Delete Account" 
            modal 
            style="width: 500px"
            :closable="true"
        >
            <div class="flex flex-col gap-4">
                <p class="text-slate-700">
                    Are you sure you want to delete your account? Once your account is deleted, all of its resources and data
                    will be permanently deleted. Please enter your password to
                    confirm you would like to permanently delete your account.
                </p>

                <div class="flex flex-col gap-2">
                    <label for="password" class="font-medium text-slate-700 text-sm">Password</label>
                    <Password
                        id="password"
                        ref="passwordInput"
                        v-model="form.password"
                        class="w-full"
                        placeholder="Enter your password"
                        @keyup.enter="deleteUser"
                        toggleMask
                        inputClass="w-full"
                        :feedback="false"
                    />
                    <small v-if="form.errors.password" class="text-red-500">{{ form.errors.password }}</small>
                </div>

                <div class="flex justify-end gap-2 mt-4">
                    <Button 
                        label="Cancel" 
                        text 
                        @click="closeModal" 
                    />
                    <Button 
                        label="Delete Account" 
                        severity="danger"
                        :loading="form.processing"
                        @click="deleteUser" 
                    />
                </div>
            </div>
        </Dialog>
    </section>
</template>

<style>
.p-password-input {
    width: 100%;
}
</style>