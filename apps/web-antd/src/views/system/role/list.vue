<script lang="ts" setup>
import type { Recordable } from '@vben/types';

import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SystemRoleApi } from '#/api';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';

import { Button, message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteRole, getRoleList, updateRole } from '#/api';
import { $t } from '#/locales';

import { useColumns, useGridFormSchema } from './data';
import AuthConfig from './modules/auth-config.vue';
import DataAuth from './modules/data-auth.vue';
import Form from './modules/form.vue';
import GrantUser from './modules/grant-user.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [AuthConfigDrawer, authConfigDrawerApi] = useVbenDrawer({
  connectedComponent: AuthConfig,
  destroyOnClose: true,
});

const [DataAuthDrawer, dataAuthDrawerApi] = useVbenDrawer({
  connectedComponent: DataAuth,
  destroyOnClose: true,
});

const [GrantUserDrawer, grantUserDrawerApi] = useVbenDrawer({
  connectedComponent: GrantUser,
  destroyOnClose: true,
});

function getCheckboxRows() {
  return (
    (gridApi.grid?.getCheckboxRecords() as
      | SystemRoleApi.SystemRole[]
      | undefined) ?? []
  ).filter((row) => row.id);
}

function onGrantUsers() {
  const rows = getCheckboxRows();
  if (!rows.length) {
    message.warning($t('system.role.noSelection'));
    return;
  }
  grantUserDrawerApi
    .setData({
      roleIds: rows.map((row) => row.id),
      roleNames: rows.map((row) => row.name),
    })
    .open();
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    fieldMappingTime: [['createTime', ['startTime', 'endTime']]],
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(onActionClick, onStatusChange),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getRoleList({
            pageNumber: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },

    toolbarConfig: {
      custom: true,
      export: false,
      refresh: { code: 'query' },
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions<SystemRoleApi.SystemRole>,
});

function onActionClick(e: OnActionClickParams<SystemRoleApi.SystemRole>) {
  switch (e.code) {
    case 'authorize': {
      onAuthorize(e.row);
      break;
    }
    case 'dataPermission': {
      dataAuthDrawerApi.setData({ id: e.row.id }).open();
      break;
    }
    case 'delete': {
      onDelete(e.row);
      break;
    }
    case 'edit': {
      onEdit(e.row);
      break;
    }
  }
}
function onAuthorize(row: SystemRoleApi.SystemRole) {
  authConfigDrawerApi.setData({ id: row.id }).open();
}

/**
 * 将Antd的Modal.confirm封装为promise，方便在异步函数中调用。
 * @param content 提示内容
 * @param title 提示标题
 */
function confirm(content: string, title: string) {
  return new Promise((reslove, reject) => {
    Modal.confirm({
      content,
      onCancel() {
        reject(new Error('已取消'));
      },
      onOk() {
        reslove(true);
      },
      title,
    });
  });
}

/**
 * 状态开关即将改变
 * @param newStatus 期望改变的状态值
 * @param row 行数据
 * @returns 返回false则中止改变，返回其他值（undefined、true）则允许改变
 */
async function onStatusChange(
  newStatus: number,
  row: SystemRoleApi.SystemRole,
) {
  const status: Recordable<string> = {
    '0': '禁用',
    '1': '启用',
  };
  try {
    await confirm(
      `你要将${row.name}的状态切换为 【${status[newStatus.toString()]}】 吗？`,
      `切换状态`,
    );
    await updateRole(row.id, { status: newStatus });
    return true;
  } catch {
    return false;
  }
}

function onEdit(row: SystemRoleApi.SystemRole) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SystemRoleApi.SystemRole) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteRole(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

function onRefresh() {
  gridApi.query();
}

function onCreate() {
  formDrawerApi.setData({}).open();
}
</script>
<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <AuthConfigDrawer />
    <DataAuthDrawer />
    <GrantUserDrawer />
    <Grid :table-title="$t('system.role.list')">
      <template #toolbar-tools>
        <Space wrap :size="12">
          <Button type="primary" @click="onCreate">
            <Plus class="size-5" />
            {{ $t('ui.actionTitle.create', [$t('system.role.name')]) }}
          </Button>
          <Button
            class="!border-[#91caff] !text-[#0958d9] hover:!border-[#1677ff] hover:!bg-[#e6f4ff] hover:!text-[#1677ff]"
            @click="onGrantUsers"
          >
            <IconifyIcon class="size-5" icon="lucide:user-plus" />
            {{ $t('system.role.grantUser') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Page>
</template>
