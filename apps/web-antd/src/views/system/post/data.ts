import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemPostApi } from '#/api/system/post';

import { z } from '#/adapter/form';
import { getPostTree } from '#/api/system/post';
import { $t } from '#/locales';

export function useSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.post.postName'),
      rules: z
        .string()
        .min(2, $t('ui.formRules.minLength', [$t('system.post.postName'), 2]))
        .max(
          50,
          $t('ui.formRules.maxLength', [$t('system.post.postName'), 50]),
        ),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        allowClear: true,
        api: getPostTree,
        class: 'w-full',
        labelField: 'name',
        valueField: 'id',
        childrenField: 'children',
      },
      fieldName: 'parentId',
      label: $t('system.post.parentPost'),
    },
    {
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        min: 0,
      },
      defaultValue: 0,
      fieldName: 'sort',
      label: $t('system.post.sort'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: $t('common.enabled'), value: '1' },
          { label: $t('common.disabled'), value: '0' },
        ],
        optionType: 'button',
      },
      defaultValue: '1',
      fieldName: 'status',
      label: $t('system.post.status'),
    },
    {
      component: 'Textarea',
      componentProps: {
        maxLength: 200,
        rows: 3,
        showCount: true,
      },
      fieldName: 'description',
      label: $t('system.post.description'),
      rules: z
        .string()
        .max(
          200,
          $t('ui.formRules.maxLength', [$t('system.post.description'), 200]),
        )
        .optional(),
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.post.postName'),
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: $t('common.enabled'), value: '1' },
          { label: $t('common.disabled'), value: '0' },
        ],
      },
      fieldName: 'status',
      label: $t('system.post.status'),
    },
  ];
}

export function useColumns(
  onActionClick?: OnActionClickFn<SystemPostApi.SystemPost>,
): VxeTableGridOptions<SystemPostApi.SystemPost>['columns'] {
  return [
    { type: 'checkbox', width: 40, fixed: 'left', align: 'center' },
    {
      align: 'left',
      field: 'name',
      fixed: 'left',
      title: $t('system.post.postName'),
      treeNode: true,
      width: 180,
    },
    {
      field: 'code',
      title: $t('system.post.code'),
      width: 160,
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'statusLabel',
      title: $t('system.post.status'),
      width: 100,
    },
    {
      field: 'sort',
      title: $t('system.post.sort'),
      width: 80,
    },
    {
      field: 'createDate',
      title: $t('system.post.createTime'),
      width: 180,
    },
    {
      field: 'description',
      minWidth: 120,
      title: $t('system.post.description'),
    },
    {
      align: 'right',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('system.post.name'),
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'append',
            icon: 'lucide:plus',
            text: $t('system.post.appendChild'),
          },
          { code: 'edit', icon: 'lucide:square-pen' },
          {
            code: 'delete',
            icon: 'lucide:trash-2',
            disabled: (row: SystemPostApi.SystemPost) => {
              return !!(row.children && row.children.length > 0);
            },
          },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: $t('system.post.operation'),
      width: 250,
    },
  ];
}