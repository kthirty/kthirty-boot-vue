import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemPostApi {
  export interface SystemPost {
    [key: string]: any;
    children?: SystemPost[];
    code?: string;
    description?: string;
    id?: string;
    name?: string;
    parentId?: string;
    sort?: number;
    status?: string;
  }
}

export async function getPostTree(params?: Recordable<any>) {
  return requestClient.get<SystemPostApi.SystemPost[]>('/sys/post/tree', {
    params,
  });
}

/** 与部门接口命名一致，岗位树数据 */
export const getPostList = getPostTree;

export async function createPost(
  data: Omit<SystemPostApi.SystemPost, 'children' | 'id'>,
) {
  return requestClient.post('/sys/post/save', data);
}

export async function updatePost(
  id: string,
  data: Omit<SystemPostApi.SystemPost, 'children' | 'id'>,
) {
  return requestClient.put('/sys/post/update', { ...data, id });
}

export async function deletePost(id: string) {
  return requestClient.delete(`/sys/post/remove/${id}`);
}

export async function deletePostBatch(ids: string[]) {
  await Promise.all(ids.map((id) => deletePost(id)));
}