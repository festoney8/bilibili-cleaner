<template>
    <div v-if="description?.length" class="mb-1.5">
        <div class="text-sm leading-6 text-orange-900">
            <div v-for="(line, index) in description" :key="index">
                <p><span class="mr-1">•</span>{{ t(line) }}</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { t } from '@src/i18n'
defineProps<{
    description: string[] | undefined
}>()
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
