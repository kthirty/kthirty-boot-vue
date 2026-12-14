import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemDataPermissionApi } from '#/api/system/data-permission';

import { h } from 'vue';

import { getMenuList } from '#/api/system/menu';
import { $t } from '#/locales';

function menuSelectProps() {
  return {
    allowClear: true,
    api: getMenuList,
    childrenField: 'children',
    class: 'w-full',
    labelField: 'name',
    treeDefaultExpandAll: true,
    valueField: 'id',
  };
}

function menuTitle() {
  return {
    title({
      label,
      meta,
    }: {
      label: string;
      meta?: { title?: string };
    }) {
      return h('span', meta?.title ? $t(meta.title) : label);
    },
  };
}

function operateOptions() {
  return ['SELECT', 'INSERT', 'UPDATE', 'DELETE'].map((value) => ({
    label: value,
    value,
  }));
}

export function useSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      dependencies: {
        show: () => false,
        triggerFields: ['name'],
      },
      fieldName: 'id',
    },
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.dataPermission.name'),
      rules: 'required',
    },
    {
      component: 'Input',
      componentProps: {
        allowClear: true,
      },
      dependencies: {
        disabled: (values) => !!values.id,
        triggerFields: ['id'],
      },
      fieldName: 'code',
      label: $t('system.dataPermission.code'),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: menuSelectProps(),
      fieldName: 'menuId',
      label: $t('system.dataPermission.menu'),
      renderComponentContent: menuTitle,
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          { label: $t('system.dataPermission.scopeTable'), value: 'TABLE' },
          { label: $t('system.dataPermission.scopeMethod'), value: 'METHOD' },
        ],
      },
      defaultValue: 'TABLE',
      fieldName: 'scopeType',
      label: $t('system.dataPermission.scopeType'),
      rules: 'required',
    },
    {
      component: 'Input',
      dependencies: {
        componentProps(values) {
          return {
            placeholder:
              values.scopeType === 'METHOD'
                ? $t('system.dataPermission.scopeMethodPlaceholder')
                : $t('system.dataPermission.scopeTablePlaceholder'),
          };
        },
        triggerFields: ['scopeType'],
      },
      fieldName: 'scopeValue',
      label: $t('system.dataPermission.scopeValue'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: operateOptions(),
      },
      defaultValue: 'SELECT',
      fieldName: 'operateType',
      label: $t('system.dataPermission.operateType'),
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          { label: $t('system.dataPermission.handleRule'), value: 'RULE' },
          { label: $t('system.dataPermission.handleScript'), value: 'SCRIPT' },
        ],
      },
      defaultValue: 'RULE',
      fieldName: 'handleType',
      label: $t('system.dataPermission.handleType'),
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        options: [
          {
            label: $t('system.dataPermission.ruleCurrentUser'),
            value: 'QUERY_CURRENT_USER_DATA',
          },
          {
            label: $t('system.dataPermission.ruleAppendSql'),
            value: 'APPEND_SQL',
          },
        ],
      },
      dependencies: {
        rules: (values) => (values.handleType === 'SCRIPT' ? null : 'required'),
        show: (values) => values.handleType !== 'SCRIPT',
        triggerFields: ['handleType'],
      },
      fieldName: 'handleRule',
      label: $t('system.dataPermission.handleContent'),
    },
    {
      component: 'Textarea',
      componentProps: {
        rows: 4,
      },
      dependencies: {
        rules: (values) => (values.handleType === 'SCRIPT' ? 'required' : null),
        show: (values) => values.handleType === 'SCRIPT',
        triggerFields: ['handleType'],
      },
      fieldName: 'handleScript',
      label: $t('system.dataPermission.handleContent'),
    },
    {
      component: 'Input',
      fieldName: 'handleParam',
      help: $t('system.dataPermission.handleParamHelp'),
      label: $t('system.dataPermission.handleParam'),
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          { label: $t('common.enabled'), value: '1' },
          { label: $t('common.disabled'), value: '0' },
        ],
      },
      defaultValue: '1',
      fieldName: 'status',
      label: $t('system.dataPermission.status'),
    },
    {
      component: 'Textarea',
      componentProps: {
        rows: 2,
      },
      fieldName: 'remarks',
      label: $t('system.dataPermission.remarks'),
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: $t('system.dataPermission.name'),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: menuSelectProps(),
      fieldName: 'menuId',
      label: $t('system.dataPermission.menu'),
      renderComponentContent: menuTitle,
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
      label: $t('system.dataPermission.status'),
    },
  ];
}

export function useColumns(
  onActionClick?: OnActionClickFn<SystemDataPermissionApi.DataPermission>,
): VxeTableGridOptions<SystemDataPermissionApi.DataPermission>['columns'] {
  return [
    {
      field: 'name',
      minWidth: 160,
      title: $t('system.dataPermission.name'),
    },
    {
      field: 'menuName',
      formatter: ({ cellValue }) => (cellValue ? $t(cellValue) : ''),
      minWidth: 140,
      title: $t('system.dataPermission.menu'),
    },
    {
      field: 'scopeValue',
      formatter: ({ row }) => {
        const type =
          row.scopeType === 'METHOD'
            ? $t('system.dataPermission.scopeMethod')
            : $t('system.dataPermission.scopeTable');
        return `${type} ${row.scopeValue ?? ''}`;
      },
      minWidth: 220,
      title: $t('system.dataPermission.scope'),
    },
    {
      field: 'operateType',
      title: $t('system.dataPermission.operateType'),
      width: 110,
    },
    {
      field: 'handleContent',
      formatter: ({ row }) => {
        const type =
          row.handleType === 'SCRIPT'
            ? $t('system.dataPermission.handleScript')
            : $t('system.dataPermission.handleRule');
        return `${type} ${row.handleContent ?? ''}`;
      },
      minWidth: 220,
      title: $t('system.dataPermission.handle'),
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'statusLabel',
      title: $t('system.dataPermission.status'),
      width: 100,
    },
    {
      align: 'right',
      cellRender: {
        attrs: {
          nameField: 'name',
          nameTitle: $t('system.dataPermission.name'),
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'test',
            icon: 'lucide:play',
            text: $t('system.dataPermission.test'),
          },
          { code: 'edit', icon: 'lucide:square-pen' },
          { code: 'delete', icon: 'lucide:trash-2' },
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: $t('system.dataPermission.operation'),
      width: 220,
    },
  ];
}
