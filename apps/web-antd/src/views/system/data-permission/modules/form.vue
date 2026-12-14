<script lang="ts" setup>
import type { SystemDataPermissionApi } from '#/api/system/data-permission';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import {
  createDataPermission,
  updateDataPermission,
} from '#/api/system/data-permission';
import { $t } from '#/locales';

import { useSchema } from '../data';

const emit = defineEmits(['success']);
const formData = ref<SystemDataPermissionApi.DataPermission>();
const getTitle = computed(() => {
  return formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.dataPermission.name')])
    : $t('ui.actionTitle.create', [$t('system.dataPermission.name')]);
});

const [Form, formApi] = useVbenForm({
  layout: 'vertical',
  schema: useSchema(),
  showDefaultActions: false,
});

const [Modal, modalApi] = useVbenModal({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    modalApi.lock();
    const data =
      await formApi.getValues<SystemDataPermissionApi.DataPermission>();
    data.handleContent =
      data.handleType === 'SCRIPT' ? data.handleScript : data.handleRule;
    try {
      await (data.id ? updateDataPermission(data) : createDataPermission(data));
      modalApi.close();
      emit('success');
    } finally {
      modalApi.lock(false);
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = modalApi.getData<SystemDataPermissionApi.DataPermission>();
    formData.value = data ?? {};
    const values = { ...formData.value };
    if (values.handleType === 'SCRIPT') {
      values.handleScript = values.handleContent;
    } else {
      values.handleRule = values.handleContent;
    }
    formApi.setValues(values);
  },
});
</script>

<template>
  <Modal :title="getTitle" class="w-full max-w-[800px]">
    <Form class="mx-4" />
  </Modal>
</template>
