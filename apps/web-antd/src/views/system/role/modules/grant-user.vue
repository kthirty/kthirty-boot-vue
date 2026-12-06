<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemUserApi } from '#/api/system/user';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { addRoleUsers } from '#/api/system/role';
import { getUserPage } from '#/api/system/user';
import { $t } from '#/locales';

import { useGridFormSchema } from '../../user/data';

const roleIds = ref<string[]>([]);
const roleNames = ref<string[]>([]);

function selectedUserIds() {
  const grid = gridApi.grid as
    | {
        getCheckboxRecords?: (isFull?: boolean) => SystemUserApi.SystemUser[];
        getCheckboxReserveRecords?: () => SystemUserApi.SystemUser[];
      }
    | undefined;
  const rows = [
    ...(grid?.getCheckboxReserveRecords?.() ?? []),
    ...(grid?.getCheckboxRecords?.(true) ?? []),
  ];
  return [...new Set(rows.map((row) => row.id).filter(Boolean))] as string[];
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnEnter: true,
  },
  gridOptions: {
    checkboxConfig: { reserve: true },
    columns: [
      { type: 'checkbox', width: 40, fixed: 'left', align: 'center' },
      { field: 'username', title: $t('system.user.username'), minWidth: 120 },
      { field: 'realName', title: $t('system.user.realName'), minWidth: 120 },
      { field: 'code', title: $t('system.user.code'), minWidth: 120 },
      { field: 'phone', title: $t('system.user.phone'), minWidth: 140 },
    ],
    height: 480,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getUserPage({
            pageNumber: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: { keyField: 'id' },
    toolbarConfig: {
      refresh: { code: 'query' },
      search: true,
    },
  } as VxeTableGridOptions<SystemUserApi.SystemUser>,
});

const [Drawer, drawerApi] = useVbenDrawer({
  class: 'w-[760px]',
  async onConfirm() {
    const userIds = selectedUserIds();
    if (!userIds.length) {
      message.warning($t('system.role.noUserSelection'));
      return;
    }
    drawerApi.lock();
    try {
      await Promise.all(
        roleIds.value.map((roleId) => addRoleUsers(roleId, [...userIds])),
      );
      message.success($t('system.role.grantUserSuccess'));
      drawerApi.close();
    } finally {
      drawerApi.lock(false);
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = drawerApi.getData<{ roleIds: string[]; roleNames: string[] }>();
    roleIds.value = data?.roleIds ?? [];
    roleNames.value = data?.roleNames ?? [];
  },
});
</script>

<template>
  <Drawer :title="$t('system.role.grantUserTitle')">
    <div class="mb-2 text-sm">
      {{ $t('system.role.selectedRoles') }}：{{ roleNames.join('、') }}
    </div>
    <Grid />
  </Drawer>
</template>
