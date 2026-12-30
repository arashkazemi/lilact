import { Admin, Datagrid, Edit, List, NumberField, Resource, SimpleForm, TextField, TextInput, Show, SimpleShowLayout } from "react-admin";

const rows = [{ id: 1, name: "Ada", n: 3 }, { id: 2, name: "Alan", n: 2 }, { id: 3, name: "Grace", n: 1 }];
const provider = {
	getList: async (_, { sort: { field, order }, filter }) => { const data = rows.filter(x => !filter.q || x.name.includes(filter.q)).sort((a, b) => (a[field] > b[field] ? 1 : -1) * (order === "ASC" ? 1 : -1)); return { data: data.map(x => ({ ...x })), total: data.length }; },
	getOne: async (_, { id }) => ({ data: { ...rows.find(x => String(x.id) === String(id)) } }),
	getMany: async () => ({ data: [] }), getManyReference: async () => ({ data: [], total: 0 }),
	update: async (_, { id, data }) => { Object.assign(rows.find(x => String(x.id) === String(id)), data); return { data: { ...data, id } }; }, updateMany: async () => ({ data: [] }), create: async () => ({ data: {} }), delete: async () => ({ data: {} }), deleteMany: async () => ({ data: [] }),
};
export const App = () => <Admin dataProvider={provider} disableTelemetry><Resource name="people" list={() => <List filters={[<TextInput key="q" source="q" alwaysOn/>]}><Datagrid rowClick="edit"><TextField source="name"/><NumberField source="n"/></Datagrid></List>} edit={() => <Edit mutationMode="pessimistic"><SimpleForm><TextInput source="name"/></SimpleForm></Edit>}/></Admin>;
export const steps = [{ click: "th >> nth=1 >> span[role=button]" }, { click: "tbody tr >> nth=0 >> td >> nth=1" }, { fill: "input[name=name]", text: "Ada L" }, { click: "[type=submit]" }];
export const wait = 1500;
