<template>
    <SwitchGroup
        class="m-0.5 h-fit w-full rounded-lg py-1 hover:bg-blue-50/50"
    >
        <div class="flex items-center">
            <SwitchLabel class="flex flex-1 flex-row text-black">
                <Switch
                    v-model="enabled"
                    :class="[
                        enabled ? 'bg-[#00AEEC]' : 'bg-gray-200',
                        'relative inline-flex h-6 w-11 items-center',
                        'rounded-full outline-hidden transition-colors',
                    ]"
                >
                    <span
                        :class="[
                            enabled ? 'translate-x-6' : 'translate-x-1',
                            'inline-block h-4 w-4 transform rounded-full',
                            'bg-white transition-transform',
                        ]"
                    />
                </Switch>
                <p class="ml-2 flex-1">{{ t(name) }}</p>
            </SwitchLabel>
        </div>
    </SwitchGroup>
    <DescriptionComp
        class="pl-9"
        v-if="description?.length"
        :description="description"
    ></DescriptionComp>
</template>

<script setup lang="ts">
import { t } from '@src/i18n'
import { ISwitchItem } from '@src/types/item'
import { logger } from '@src/utils/logger'
import { GM_getValue, GM_setValue } from '$'
import { Switch, SwitchGroup, SwitchLabel } from '@headlessui/vue'
import { ref, watch } from 'vue'
import DescriptionComp from './DescriptionComp.vue'

const item = defineProps<ISwitchItem>()

const enabled = ref(GM_getValue(item.id, item.defaultEnable))

watch(enabled, () => {
    try {
        if (enabled.value) {
            if (!item.noStyle) {
                document.documentElement.setAttribute(
                    item.attrName ?? item.id,
                    '',
                )
            }
            if (item.enableFn) {
                item.enableFn()?.catch(() => {})
            }
            GM_setValue(item.id, true)
        } else {
            if (!item.noStyle) {
                document.documentElement.removeAttribute(
                    item.attrName ?? item.id,
                )
            }
            if (item.disableFn) {
                item.disableFn()?.catch((err) => {
                    throw err
                })
            }
            GM_setValue(item.id, false)
        }
    } catch (err) {
        logger.error(`SwitchComp ${item.id} error`, err)
    }
})
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
