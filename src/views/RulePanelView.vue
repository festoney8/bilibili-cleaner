<template>
    <PanelComp
        v-bind="{
            title: 'bilibili 页面净化大师',
            widthPercent: 28,
            heightPercent: 85,
            minWidth: 360,
            minHeight: 600,
        }"
        v-show="store.isShow"
        @close="store.hide"
    >
        <div v-for="(rule, i) in currRules" :key="i">
            <div v-for="(group, j) in rule.groups" :key="j">
                <DisclosureComp
                    v-bind="{
                        title: group.name,
                        isFold: group.fold,
                        isSpecial: rule.isSpecial,
                    }"
                >
                    <div
                        v-for="(item, innerIndex) in group.items"
                        :key="innerIndex"
                    >
                        <SwitchComp
                            v-if="item.type === 'switch'"
                            v-bind="item"
                        ></SwitchComp>
                        <NumberComp
                            v-else-if="item.type === 'number'"
                            v-bind="item"
                        ></NumberComp>
                        <StringComp
                            v-else-if="item.type === 'string'"
                            v-bind="item"
                        ></StringComp>
                        <EditorComp
                            v-else-if="item.type === 'editor'"
                            v-bind="item"
                            @edit="handleEdit"
                        ></EditorComp>
                        <ListComp
                            v-else-if="item.type === 'list'"
                            v-bind="item"
                        ></ListComp>
                    </div>
                </DisclosureComp>
            </div>
        </div>
        <EditorDialog ref="editorDialogRef"></EditorDialog>
    </PanelComp>
</template>

<script setup lang="ts">
import DisclosureComp from '@src/components/DisclosureComp.vue'
import EditorDialog from '@src/components/EditorDialog.vue'
import EditorComp from '@src/components/items/EditorComp.vue'
import ListComp from '@src/components/items/ListComp.vue'
import NumberComp from '@src/components/items/NumberComp.vue'
import StringComp from '@src/components/items/StringComp.vue'
import SwitchComp from '@src/components/items/SwitchComp.vue'
import PanelComp from '@src/components/PanelComp.vue'
import { rules } from '@src/modules/rules'
import { useRulePanelStore } from '@src/stores/view'
import { Rule } from '@src/types/collection'
import { IEditorItem } from '@src/types/item'
import { ref } from 'vue'

const store = useRulePanelStore()
const editorDialogRef = ref<InstanceType<typeof EditorDialog> | null>(null)

const handleEdit = (item: IEditorItem) => {
    editorDialogRef.value?.openEditor(item)
}

const currRules: Rule[] = []

for (const rule of rules) {
    if (rule.checkFn()) {
        currRules.push(rule)
    }
}
</script>

<!-- vi: set shiftwidth=4 tabstop=4 expandtab: -->
