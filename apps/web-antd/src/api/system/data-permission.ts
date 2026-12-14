import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemDataPermissionApi {
  export interface DataPermission {
    [key: string]: any;
    code?: string;
    handleContent?: string;
    handleParam?: string;
    handleType?: string;
    id?: string;
    menuId?: string;
    menuName?: string;
    name?: string;
    operateType?: string;
    remarks?: string;
    scopeType?: string;
    scopeValue?: string;
    status?: string;
  }
}

export async function getDataPermissionPage(params: Recordable<any>) {
  return requestClient.get('/sys/data-permission/page', { params });
}

export async function getDataPermissionList() {
  return requestClient.get<SystemDataPermissionApi.DataPermission[]>(
    '/sys/data-permission/list',
  );
}

export async function createDataPermission(
  data: SystemDataPermissionApi.DataPermission,
) {
  return requestClient.post('/sys/data-permission/save', data);
}

export async function updateDataPermission(
  data: SystemDataPermissionApi.DataPermission,
) {
  return requestClient.put('/sys/data-permission/update', data);
}

export async function deleteDataPermission(id: string) {
  return requestClient.delete(`/sys/data-permission/remove/${id}`);
}

export async function testDataPermission(data: Recordable<any>) {
  return requestClient.post<{ message?: string; sql?: string }>(
    '/sys/data-permission/test',
    data,
  );
}
