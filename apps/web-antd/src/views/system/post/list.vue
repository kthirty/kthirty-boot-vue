<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SystemPostApi } from '#/api/system/post';

import { Page, useVbenModal } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';

import { Button, message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deletePost,
  deletePostBatch,
  getPostTree,
  updatePost,
} from '#/api/system/post';
import { $t } from '#/locales';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

function hasChildren(row: SystemPostApi.SystemPost) {
  return !!(row.children && row.children.length > 0);
}

function getCheckboxRows() {
  return (
    gridApi.grid?.getCheckboxRecords() as SystemPostApi.SystemPost[] | undefined
  )?.filter((row) => row.id) ?? [];
}

function onEdit(row: SystemPostApi.SystemPost) {
  formModalApi.setData(row).open();
}

function onAppend(row: SystemPostApi.SystemPost) {
  formModalApi.setData({ parentId: row.id }).open();
}

function onCreate() {
  formModalApi.setData(null).open();
}

function onDelete(row: SystemPostApi.SystemPost) {
  const { id } = row;
  if (!id) return;
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deletePost(id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
        key: 'action_process_msg',
      });
      refreshGrid();
    })
    .catch(() => {
      hideLoading();
    });
}

function onActionClick({
  code,
  row,
}: OnActionClickParams<SystemPostApi.SystemPost>) {
  switch (code) {
    case 'append': {
      onAppend(row);
      break;
    }
    case 'delete': {
      onDelete(row);
      break;
    }
    case 'edit': {
      onEdit(row);
      break;
    }
  }
}

function onBatchDelete() {
  const rows = getCheckboxRows();
  if (!rows.length) {
    message.warning($t('system.post.noSelection'));
    return;
  }
  const deletable = rows.filter((row) => !hasChildren(row));
  if (!deletable.length) {
    message.warning($t('system.post.batchDeleteBlocked'));
    return;
  }
  if (deletable.length < rows.length) {
    message.info($t('system.post.batchDeletePartial'));
  }
  Modal.confirm({
    title: $t('system.post.batchDelete'),
    content: $t('system.post.batchDeleteConfirm', [deletable.length]),
    onOk: async () => {
      const hideLoading = message.loading({
        content: $t('system.post.batchDeleting'),
        duration: 0,
        key: 'post_batch_delete',
      });
      try {
        await deletePostBatch(deletable.map((row) => row.id!));
        message.success(
          $t('ui.actionMessage.deleteSuccess', [deletable.length]),
        );
        refreshGrid();
      } finally {
        hideLoading();
      }
    },
  });
}

async function onBatchStatus(status: '0' | '1') {
  const rows = getCheckboxRows();
  if (!rows.length) {
    message.warning($t('system.post.noSelection'));
    return;
  }
  const label = status === '1' ? $t('common.enabled') : $t('common.disabled');
  Modal.confirm({
    title: $t('system.post.batchStatus'),
    content: $t('system.post.batchStatusConfirm', [rows.length, label]),
    onOk: async () => {
      await Promise.all(
        rows.map((row) => updatePost(row.id!, { status })),
      );
      message.success($t('system.post.batchStatusSuccess', [label]));
      refreshGrid();
    },
  });
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    checkboxConfig: {
      checkStrictly: true,
    },
    columns: useColumns(onActionClick),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: async (_params, formValues) => {
          return await getPostTree(formValues);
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
    treeConfig: {
      parentField: 'parentId',
      rowField: 'id',
      transform: false,
      expandAll: true,
    },
  } as VxeTableGridOptions<SystemPostApi.SystemPost>,
});

async function refreshGrid() {
  await gridApi.query();
  gridApi.grid?.setAllTreeExpand(true);
}
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="refreshGrid" />
    <Grid :table-title="$t('system.post.list')">
      <template #toolbar-tools>
        <Space wrap :size="12">
          <Button type="primary" @click="onCreate">
            <Plus class="size-5" />
            {{ $t('ui.actionTitle.create', [$t('system.post.name')]) }}
          </Button>
          <Button danger @click="onBatchDelete">
            <IconifyIcon class="size-5" icon="lucide:trash-2" />
            {{ $t('system.post.batchDelete') }}
          </Button>
          <Button
            class="!border-[#95de64] !text-[#389e0d] hover:!border-[#52c41a] hover:!bg-[#f6ffed] hover:!text-[#52c41a]"
            @click="onBatchStatus('1')"
          >
            <IconifyIcon class="size-5" icon="lucide:circle-check" />
            {{ $t('system.post.batchEnable') }}
          </Button>
          <Button
            class="!border-[#ffd591] !text-[#d46b08] hover:!border-[#fa8c16] hover:!bg-[#fff7e6] hover:!text-[#fa8c16]"
            @click="onBatchStatus('0')"
          >
            <IconifyIcon class="size-5" icon="lucide:ban" />
            {{ $t('system.post.batchDisable') }}
          </Button>
        </Space>
      </template>
    </Grid>
  </Page>
</template>