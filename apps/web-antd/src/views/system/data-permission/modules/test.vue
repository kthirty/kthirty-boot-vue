<script lang="ts" setup>
import type { SystemDataPermissionApi } from '#/api/system/data-permission';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Input } from 'ant-design-vue';

import { testDataPermission } from '#/api/system/data-permission';
import { $t } from '#/locales';

const rule = ref<SystemDataPermissionApi.DataPermission>();
const testSql = ref('select * from sys_user');
const testUsername = ref('');
const testOrgCode = ref('');
const testResult = ref('');
const testMessage = ref('');

const [Modal, modalApi] = useVbenModal({
  confirmText: $t('system.dataPermission.test'),
  async onConfirm() {
    if (!rule.value) return;
    modalApi.lock();
    testResult.value = '';
    testMessage.value = '';
    try {
      const res = await testDataPermission({
        handleContent: rule.value.handleContent,
        handleParam: rule.value.handleParam,
        handleType: rule.value.handleType,
        operateType: rule.value.operateType,
        orgCode: testOrgCode.value,
        testSql: testSql.value,
        username: testUsername.value,
      });
      testResult.value = res?.sql ?? '';
      testMessage.value = res?.message ?? '';
    } finally {
      modalApi.lock(false);
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) return;
    rule.value = modalApi.getData<SystemDataPermissionApi.DataPermission>();
    testResult.value = '';
    testMessage.value = '';
  },
});
</script>

<template>
  <Modal
    :title="$t('system.dataPermission.test')"
    class="w-full max-w-[800px]"
  >
    <div class="mx-4">
      <div class="mb-3">
        <div class="mb-1">{{ $t('system.dataPermission.testSql') }}</div>
        <Input.TextArea v-model:value="testSql" :rows="3" />
      </div>
      <div class="mb-3 grid grid-cols-2 gap-3">
        <div>
          <div class="mb-1">{{ $t('system.dataPermission.testUsername') }}</div>
          <Input v-model:value="testUsername" />
        </div>
        <div>
          <div class="mb-1">{{ $t('system.dataPermission.testOrgCode') }}</div>
          <Input v-model:value="testOrgCode" />
        </div>
      </div>
      <div v-if="testMessage" class="text-red-500">{{ testMessage }}</div>
      <div v-if="testResult" class="mt-3">
        <div class="mb-1">{{ $t('system.dataPermission.testResult') }}</div>
        <pre class="whitespace-pre-wrap break-all rounded bg-gray-100 p-3 text-sm">{{ testResult }}</pre>
      </div>
    </div>
  </Modal>
</template>
