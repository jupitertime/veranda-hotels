import { Admin, Resource, List, Datagrid, TextField, EmailField, BooleanField } from 'react-admin';
import dataProvider from './dataProvider';

const UsersList = () => (
  <List>
    <Datagrid rowClick={false}>
      <TextField source="id" />
      <TextField source="username" />
      <EmailField source="email" />
      <TextField source="role" />
      <TextField source="phone" />
    </Datagrid>
  </List>
);

const PropertiesList = () => (
  <List>
    <Datagrid rowClick={false}>
      <TextField source="id" />
      <TextField source="title" />
      <TextField source="price_per_night" />
      <BooleanField source="is_approved" />
    </Datagrid>
  </List>
);

export default function AdminApp() {
  return (
    <Admin basename="/admin" dataProvider={dataProvider}>
      <Resource name="users" list={UsersList} />
      <Resource name="properties" list={PropertiesList} />
    </Admin>
  );
}


