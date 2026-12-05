<template>
    <div class="mx-auto w-full bg-white p-1.5">
        <Disclosure v-slot="{ open }" :default-open="!isFold">
            <DisclosureButton
                :class="[
                    'flex w-full justify-between rounded-lg px-4 py-1.5',
                    'text-left font-bold outline-hidden',
                    {
                        'bg-blue-100/60 text-blue-900 hover:bg-blue-100':
                            !isSpecial,
                        'bg-purple-100/60 text-purple-900 hover:bg-purple-100':
                            isSpecial,
                    },
                ]"
            >
                <span>{{ t(title) || 'Disclosure Title' }}</span>
                <ChevronUpIcon
                    :class="{
                        'rotate-180 transition-transform': open,
                        'rotate-90 transition-transform': !open,
                        'text-blue-500': !isSpecial,
                        'text-purple-500': isSpecial,
                    }"
                    class="h-6 w-6"
                />
            </DisclosureButton>
            <DisclosurePanel
                :unmount="false"
                class="pt-2 pr-2 pl-3 text-gray-500"
            >
                <slot />
            </DisclosurePanel>
        </Disclosure>
    </div>
</template>

<script setup lang="ts">
import { t } from '@src/i18n'
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/vue'
import { ChevronUpIcon } from '@heroicons/vue/20/solid'

defineProps<{
    // 小标题
    // Section heading.
    title: string

    // 是否折叠
    // Whether the section is collapsed.
    isFold?: boolean

    // 是否为特殊组
    // Whether this is a special group.
    isSpecial?: boolean
}>()
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
