<template>
    <div class="text-base">
        <RulePanelView></RulePanelView>
        <VideoFilterPanelView></VideoFilterPanelView>
        <CommentFilterPanelView></CommentFilterPanelView>
        <DynamicFilterPanelView></DynamicFilterPanelView>
        <ContextMenuView></ContextMenuView>
        <SideBtnView></SideBtnView>
        <ArticleFilterPanelView></ArticleFilterPanelView>
        <PanelComp
            v-if="settingsOpen"
            title="导入或导出设置"
            :width-percent="32"
            :height-percent="30"
            :min-width="300"
            :min-height="260"
            @close="closeSettings"
        >
            <div class="flex flex-col gap-4 p-2">
                <button
                    type="button"
                    class="cursor-pointer rounded-lg bg-sky-700 px-4 py-2.5 font-semibold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                    @click="exportSettings"
                >
                    {{ t('导出 JSON 文件') }}
                </button>
                <div
                    class="flex flex-col items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                    <p id="import-help" class="text-sm text-slate-700">
                        {{ t('导入 JSON 文件以合并设置并刷新页面') }}
                    </p>
                    <button
                        type="button"
                        aria-describedby="import-help"
                        class="cursor-pointer rounded-lg border border-sky-700 bg-white px-4 py-2 font-semibold text-sky-800 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                        @click="fileInput?.click()"
                    >
                        {{ t('选择 JSON 文件') }}
                    </button>
                    <input
                        ref="fileInput"
                        hidden
                        type="file"
                        accept=".json,application/json"
                        @change="loadFile"
                    />
                    <p v-if="failed" role="alert" class="text-sm text-red-700">
                        {{ t('无法导入此设置文件') }}
                    </p>
                </div>
            </div>
        </PanelComp>
        <PanelComp
            v-if="notice"
            title="Bilibili Cleaner"
            :width-percent="28"
            :height-percent="25"
            :min-width="280"
            :min-height="150"
            @close="notice = ''"
        >
            <p role="alert" class="whitespace-pre-line">{{ t(notice) }}</p>
        </PanelComp>
    </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { exportSettings, importSettings, settingsOpen } from './utils/settings'
import PanelComp from './components/PanelComp.vue'
import { t } from './i18n'
import { notice } from './stores/notice'
import CommentFilterPanelView from './views/CommentFilterPanelView.vue'
import ContextMenuView from './views/ContextMenuView.vue'
import DynamicFilterPanelView from './views/DynamicFilterPanelView.vue'
import RulePanelView from './views/RulePanelView.vue'
import ArticleFilterPanelView from './views/ArticleFilterPanelView.vue'
import SideBtnView from './views/SideBtnView.vue'
import VideoFilterPanelView from './views/VideoFilterPanelView.vue'
const fileInput = ref<HTMLInputElement | null>(null)
const failed = ref(false)
function closeSettings() {
    settingsOpen.value = false
    failed.value = false
}
async function loadFile(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    try {
        importSettings(await file.text())
        location.reload()
    } catch {
        failed.value = true
        input.value = ''
    }
}
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
