<script lang="ts" setup>
import type { BpmnLintResult, ValidateBpmnOptions } from 'kthirty-bpmn-vue3';

import type { FlwModelApi } from '../api';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';
import { BpmnDesigner } from 'kthirty-bpmn-vue3';

import { getModel, saveModel } from '../api';

import 'kthirty-bpmn-vue3/dist/style.css';

const emit = defineEmits(['success', 'close']);

const formData = ref<FlwModelApi.Model>({});
const formLoading = ref(false);
const designerRef = ref<{
  validate: (options?: ValidateBpmnOptions) => Promise<BpmnLintResult>;
}>();

function formatLintSummary(result: BpmnLintResult) {
  const first = result.issues.find((item) => item.category === 'error') ?? result.issues[0];
  const tail =
    result.errorCount > 1
      ? `（另有 ${result.errorCount - 1} 项错误${result.warningCount > 0 ? `，${result.warningCount} 项警告` : ''}）`
      : (result.warningCount > 0
        ? `（${result.warningCount} 项警告）`
        : '');
  return `${first?.message ?? '流程校验未通过'}${tail}`;
}

const [Modal, modalApi] = useVbenModal({
  appendToMain: true,
  zIndex: 990,
  modal: false,
  async onConfirm() {
    const lint = await designerRef.value?.validate({ failOn: 'error' });
    if (lint && !lint.valid) {
      message.error(formatLintSummary(lint));
      return;
    }
    try {
      await saveModel({ ...formData.value });
      message.success('编辑成功');
      modalApi.close();
      emit('success');
    } finally {
      formLoading.value = false;
    }
  },
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<any>();
      formData.value = data ? { ...data } : {};
      if (formData.value.id) {
        formLoading.value = true;
        const res = await getModel(formData.value.id);
        formData.value = res;
        formLoading.value = false;
      }
    }
  },
  onCancel() {
    emit('close');
    modalApi.close();
  },
});
</script>

<template>
  <Modal title="模型编辑">
    <BpmnDesigner
      ref="designerRef"
      v-model:xml="formData.xml"
      v-if="!formLoading"
      :option="{
        designer: { processEngine: 'flowable' },
        validate: { failOn: 'error' },
      }"
    />
  </Modal>
</template>
