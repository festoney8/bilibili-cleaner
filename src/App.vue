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
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
