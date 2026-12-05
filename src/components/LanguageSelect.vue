<template>
    <select
        v-model="language"
        :aria-label="t('语言')"
        class="cursor-pointer rounded bg-white px-2 text-sm text-black"
        @click.stop
        @pointerdown.stop
        @keydown.stop
    >
        <option v-for="(label, code) in languages" :key="code" :value="code">
            {{ label }}
        </option>
    </select>
</template>

<script setup lang="ts">
import { language, languages, t } from '@src/i18n'
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
