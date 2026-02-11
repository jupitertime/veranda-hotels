import type { DataProvider, DeleteResult, RaRecord, UpdateResult, GetOneResult, GetManyResult, GetManyReferenceResult, UpdateManyResult, CreateResult } from 'react-admin';
import { axiosInstance } from '@/shared/lib/axiosInstance';


const dataProvider: DataProvider = {
  // Список
  getList: async (resource, params) => {
    if (resource === 'users') {
      const resp = await axiosInstance.get('/admin/users');
      const data = resp.data?.data ?? [];
      return { data, total: data.length };
    }

    if (resource === 'properties') {
      const resp = await axiosInstance.get('/properties', {
        params: params.filter,
      });
      const items = resp.data?.data?.items ?? [];
      const total = resp.data?.data?.total ?? items.length;
      return { data: items, total };
    }

    throw new Error(`Получение списка не реализовано для "${resource}"`);
  },

  // Получение одного элемента
  getOne: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['getOne']>[1],
  ): Promise<GetOneResult<RecordType>> => {
    throw new Error(`Получение одного элемента не реализовано для "${resource}"`);
  },

  // Получение множества элементов
  getMany: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['getMany']>[1],
  ): Promise<GetManyResult<RecordType>> => {
    throw new Error(`Получение множества элементов не реализовано для "${resource}"`);
  },

  // Получение по ссылке
  getManyReference: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['getManyReference']>[1],
  ): Promise<GetManyReferenceResult<RecordType>> => {
    throw new Error(`Получение по ссылке не реализовано для "${resource}"`);
  },

  // Создание
  create: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['create']>[1],
  ): Promise<CreateResult<RecordType>> => {
    throw new Error(`Создание не реализовано для "${resource}"`);
  },

  // Удаление пользователя
  delete: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['delete']>[1],
  ): Promise<DeleteResult<RecordType>> => {
    if (resource === 'users') {
      await axiosInstance.delete(`/admin/users/${params.id}`);
      return { data: { id: params.id } as RecordType };
    }

    throw new Error(`Удаление не реализовано для "${resource}"`);
  },

  // Подтверждение объявления
  update: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['update']>[1],
  ): Promise<UpdateResult<RecordType>> => {
    if (resource === 'properties' && params.data?.is_approved === true) {
      await axiosInstance.patch(`/admin/properties/${params.id}/approve`);
      return { data: { ...(params.data as RecordType) } };
    }

    throw new Error(`Обновление не реализовано для "${resource}"`);
  },

  // Обновление множества
  updateMany: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['updateMany']>[1],
  ): Promise<UpdateManyResult<RecordType>> => {
    throw new Error(`Обновление множества не реализовано для "${resource}"`);
  },

  // Удаление множества
  deleteMany: async <RecordType extends RaRecord = RaRecord>(
    resource: string,
    params: Parameters<DataProvider['deleteMany']>[1],
  ): Promise<{ data: RecordType['id'][] }> => {
    throw new Error(`Удаление множества не реализовано для "${resource}"`);
  },
};

export default dataProvider;


