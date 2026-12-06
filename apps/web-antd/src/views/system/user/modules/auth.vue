<script setup lang="ts">
import type { Recordable } from '@vben/types';

import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';

import { nextTick, onMounted, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, Divider, message, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getDeptList, getPostTree, getRoleAllList } from '#/api';
import { getUserInfo, saveUserAuth } from '#/api/system/user';
import { $t } from '#/locales';

const emit = defineEmits(['success']);

const deptTree = ref<Recordable<any>[]>([]);
const postOptions = ref<Recordable<any>[]>([]);
const roleOptions = ref<Recordable<any>[]>([]);

const userId = ref<string>();
const postList = ref<Recordable<any>[]>([]);
const roleIds = ref<string[]>([]);

const popupContainer = ref<HTMLElement>();

async function loadDeptTree() {
  deptTree.value = await getDeptList();
}
async function loadPostTree() {
  postOptions.value = await getPostTree({});
}
async function loadRoleOptions() {
  roleOptions.value = await getRoleAllList();
}

function syncGridData() {
  nextTick(() => {
    gridApi.grid?.loadData(postList.value);
  });
}

async function loadAuthConfig() {
  if (!userId.value) return;
  drawerApi.lock();
  try {
    const user = await getUserInfo(userId.value);
    postList.value = (user.deptRls ?? []).map((item: Recordable<any>) => ({
      deptId: item.deptId,
      postId: item.postId,
      isMain: item.isMain ?? '0',
    }));
    roleIds.value = (user.roleRls ?? []).map(
      (item: Recordable<any>) => item.roleId,
    );
    syncGridData();
  } finally {
    drawerApi.lock(false);
  }
}

async function beforeMainChange(newVal: string, row: Recordable<any>) {
  if (newVal === '1') {
    postList.value.forEach((item) => {
      if (item !== row) item.isMain = '0';
    });
  }
  return true;
}

const treeSelectProps = (treeData: typeof deptTree) => ({
  class: 'w-full',
  getPopupContainer: () => popupContainer.value ?? document.body,
  treeData,
  treeDefaultExpandAll: true,
  fieldNames: {
    label: 'name',
    value: 'id',
    children: 'children',
  },
});

function onDeletePost(row: Recordable<any>) {
  postList.value = postList.value.filter((item) => item !== row);
  syncGridData();
}

function onPostActionClick({ code, row }: OnActionClickParams) {
  if (code === 'delete') onDeletePost(row);
}

const [Grid, gridApi] = useVbenVxeGrid({
  showSearchForm: false,
  gridOptions: {
    border: false,
    height: 280,
    pagerConfig: { enabled: false },
    columns: [
      {
        field: 'deptId',
        title: $t('system.user.auth.dept'),
        minWidth: 160,
        cellRender: {
          name: 'CellTreeSelect',
          props: treeSelectProps(deptTree),
        },
      },
      {
        field: 'postId',
        title: $t('system.user.auth.post'),
        minWidth: 160,
        cellRender: {
          name: 'CellTreeSelect',
          props: treeSelectProps(postOptions),
        },
      },
      {
        field: 'isMain',
        title: $t('system.user.auth.isMain'),
        width: 110,
        cellRender: {
          name: 'CellSwitch',
          attrs: {
            beforeChange: beforeMainChange,
          },
          props: {
            checkedChildren: $t('common.yes'),
            unCheckedChildren: $t('common.no'),
          },
        },
      },
      {
        align: 'center',
        width: 100,
        cellRender: {
          name: 'CellOperation',
          attrs: { onClick: onPostActionClick },
          options: [{ code: 'delete', icon: 'lucide:trash-2' }],
        },
        field: 'operation',
        title: $t('system.user.operation'),
      },
    ],
  } as VxeTableGridOptions,
});

const [Drawer, drawerApi] = useVbenDrawer({
  class: 'w-1/2',
  async onConfirm() {
    if (!userId.value) return;
    const deptRls = postList.value
      .filter((row) => row.deptId)
      .map((row) => ({
        deptId: row.deptId,
        postId: row.postId,
        isMain: row.isMain ?? '0',
      }));
    const roleRls = (roleIds.value ?? []).map((roleId) => ({ roleId }));
    drawerApi.lock();
    try {
      await saveUserAuth({
        id: userId.value,
        deptRls,
        roleRls,
      });
      message.success($t('system.user.auth.saveSuccess'));
      emit('success');
      drawerApi.close();
    } finally {
      drawerApi.lock(false);
    }
  },
  onOpenChange(isOpen) {
    if (!isOpen) return;
    userId.value = drawerApi.getData<Recordable<any>>().id;
    postList.value = [];
    roleIds.value = [];
    loadAuthConfig();
  },
});

onMounted(() => {
  popupContainer.value = document.body;
  loadDeptTree();
  loadPostTree();
  loadRoleOptions();
});

function onAddPost() {
  postList.value.push({
    deptId: undefined,
    postId: undefined,
    isMain: postList.value.some((row) => row.isMain === '1') ? '0' : '1',
  });
  syncGridData();
}

const filterOption = (input: string, option: Recordable<any>) => {
  return (option?.name ?? '')
    .toLowerCase()
    .includes(input.toLowerCase());
};
</script>

<template>
  <Drawer :title="$t('system.user.authorize')">
    <Divider orientation="left">
      <span class="text-lg font-bold">{{ $t('system.user.auth.deptPost') }}</span>
    </Divider>
    <div class="overflow-y-auto p-4">
      <Grid>
        <template #toolbar-tools>
          <Button type="primary" @click="onAddPost">
            <Plus class="size-5" />
            {{ $t('ui.actionTitle.create', [$t('system.user.auth.deptPost')]) }}
          </Button>
        </template>
      </Grid>
    </div>
    <Divider orientation="left">
      <span class="text-lg font-bold">{{ $t('system.user.auth.role') }}</span>
    </Divider>
    <div class="overflow-y-auto p-4">
      <Select
        v-model:value="roleIds"
        mode="multiple"
        class="w-full"
        :options="roleOptions"
        allow-clear
        show-search
        :field-names="{ label: 'name', value: 'id' }"
        :placeholder="$t('ui.placeholder.select')"
        :filter-option="filterOption"
      />
    </div>
  </Drawer>
</template>