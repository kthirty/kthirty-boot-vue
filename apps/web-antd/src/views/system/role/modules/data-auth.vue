<script setup lang="ts">
import type { DataNode } from 'ant-design-vue/es/tree';

import type { SystemDataPermissionApi } from '#/api/system/data-permission';

import { ref } from 'vue';

import { Tree, useVbenDrawer } from '@vben/common-ui';

import { Spin } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { getDataPermissionList } from '#/api/system/data-permission';
import {
  getRoleDataPermissions,
  updateRoleDataPermissions,
} from '#/api/system/role';
import { $t } from '#/locales';

import { useDataAuthFormSchema } from '../data';

const rules = ref<SystemDataPermissionApi.DataPermission[]>([]);
const treeData = ref<DataNode[]>([]);
const loading = ref(false);
const id = ref<string>();

const [Form, formApi] = useVbenForm({
  schema: useDataAuthFormSchema(),
  showDefaultActions: false,
});

function buildTree(rows: SystemDataPermissionApi.DataPermission[]) {
  const groups = new Map<string, DataNode>();
  for (const row of rows) {
    const key = row.menuId || 'none';
    if (!groups.has(key)) {
      groups.set(key, {
        children: [],
        id: `menu:${key}`,
        name: row.menuName
          ? $t(row.menuName)
          : $t('system.dataPermission.noMenu'),
      } as DataNode);
    }
    groups.get(key)?.children?.push({
      id: row.id,
      name: `${row.name}（${row.operateType} / ${row.scopeValue}）`,
    } as DataNode);
  }
  return [...groups.values()];
}

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues<{ dataPermissionIds: string[] }>();
    const allowed = new Set(rules.value.map((item) => item.id));
    const dataPermissionIds = (values.dataPermissionIds ?? []).filter((item) =>
      allowed.has(item),
    );
    if (!id.value) return;
    drawerApi.lock();
    updateRoleDataPermissions(id.value, dataPermissionIds)
      .then(() => {
        drawerApi.close();
      })
      .finally(() => {
        drawerApi.lock(false);
      });
  },
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    const data = drawerApi.getData<{ id: string }>();
    formApi.resetForm();
    id.value = data?.id;
    loading.value = true;
    drawerApi.lock();
    try {
      const [rows, checked] = await Promise.all([
        getDataPermissionList(),
        data?.id ? getRoleDataPermissions(data.id) : Promise.resolve([]),
      ]);
      rules.value = rows ?? [];
      treeData.value = buildTree(rules.value);
      formApi.setValues({ dataPermissionIds: checked ?? [] });
    } finally {
      loading.value = false;
      drawerApi.unlock();
    }
  },
});
</script>

<template>
  <Drawer :title="$t('system.role.dataPermission')">
    <Form>
      <template #dataPermissionIds="slotProps">
        <Spin :spinning="loading" class="w-full">
          <Tree
            :tree-data="treeData"
            multiple
            bordered
            :default-expanded-level="1"
            v-bind="slotProps"
            value-field="id"
            label-field="name"
          />
        </Spin>
      </template>
    </Form>
  </Drawer>
</template>
