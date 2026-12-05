<template>
    <div class="my-1 flex items-center py-1 text-black">
        <div>{{ t(name) }}</div>
        <input
            type="number"
            :step="step"
            v-model="currValue"
            @keydown.stop
            :class="[
                'ml-auto block w-1/5 rounded-lg border border-gray-300',
                'bg-white px-2.5 py-1.5 text-sm outline-hidden',
                'invalid:border-2 invalid:border-red-500',
                'focus:border-gray-500 focus:invalid:border-red-500',
            ]"
        />
        <div v-if="addonText" class="ml-2">{{ t(addonText) }}</div>
    </div>
    <DescriptionComp
        class="pl-1"
        v-if="description?.length"
        :description="description"
    ></DescriptionComp>
</template>

<script setup lang="ts">
import { t } from '@src/i18n'
import { INumberItem } from '@src/types/item'
import { logger } from '@src/utils/logger'
import { GM_getValue, GM_setValue } from '$'
import { watchThrottled } from '@vueuse/core'
import { ref } from 'vue'
import DescriptionComp from './DescriptionComp.vue'

const item = defineProps<INumberItem>()

const currValue = ref(GM_getValue(item.id, item.defaultValue))

watchThrottled(
    currValue,
    (newValue, oldValue) => {
        try {
            if (newValue > item.maxValue) {
                currValue.value = item.maxValue
            }
            if (newValue < item.minValue) {
                currValue.value = item.minValue
            }

            // 样式生效、失效
            // Apply or remove the style.
            if (oldValue === item.disableValue) {
                if (!item.noStyle) {
                    document.documentElement.setAttribute(
                        item.attrName ?? item.id,
                        '',
                    )
                }
            }
            if (newValue === item.disableValue) {
                if (!item.noStyle) {
                    document.documentElement.removeAttribute(
                        item.attrName ?? item.id,
                    )
                }
                item.disableFn?.()?.catch((err) => {
                    throw err
                })
            } else if (currValue.value !== oldValue) {
                item.fn(currValue.value)?.catch((err) => {
                    throw err
                })
            }
            GM_setValue(item.id, currValue.value)
        } catch (err) {
            logger.error(`NumberComp ${item.id} error`, err)
        }
    },
    { throttle: 250, trailing: true },
)
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
