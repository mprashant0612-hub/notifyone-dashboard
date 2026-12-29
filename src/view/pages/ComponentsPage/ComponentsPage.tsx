import React, { useEffect, useState } from 'react';
import { Button, Popconfirm, Space, Table, Tag, Typography } from 'antd';
import { toast } from 'react-toastify';
import ComponentEditor, { includeTag } from './ComponentEditor';
import {
  deleteComponent,
  EmailComponent,
  errorMessage,
  listComponents,
} from './api';

const ComponentsPage = () => {
  const [components, setComponents] = useState<EmailComponent[]>([]);
  const [loading, setLoading] = useState(true);
  // null: closed. 'new': a new component.
  const [editing, setEditing] = useState<EmailComponent | 'new' | null>(null);

  const load = () => {
    setLoading(true);
    listComponents()
      .then(setComponents)
      .catch((error: any) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = (component: EmailComponent) =>
    deleteComponent(component.id)
      .then(load)
      .catch((error: any) => toast.error(errorMessage(error)));

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Description', dataIndex: 'description' },
    {
      title: 'Use it with',
      render: (_: unknown, component: EmailComponent) => (
        <Typography.Text code copyable>
          {includeTag(component.name)}
        </Typography.Text>
      ),
    },
    {
      title: 'Used by',
      render: (_: unknown, component: EmailComponent) =>
        component.used_by.length
          ? component.used_by.map((email) => (
              <Tag key={`${email.app_name}/${email.event_name}`}>
                {email.app_name} / {email.event_name}
              </Tag>
            ))
          : 'No email yet',
    },
    {
      title: '',
      render: (_: unknown, component: EmailComponent) => (
        <Space>
          <Button type="link" onClick={() => setEditing(component)}>
            Edit
          </Button>
          <Popconfirm
            title={`Delete ${component.name}?`}
            onConfirm={() => remove(component)}
          >
            <Button type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="px-10 py-10 content-wrapper">
      <Typography.Title level={4}>Email components</Typography.Title>
      <Typography.Paragraph type="secondary">
        Parts shared by several emails, such as a header, a footer or a price
        summary.
      </Typography.Paragraph>
      <Button type="primary" onClick={() => setEditing('new')}>
        New component
      </Button>
      <Table
        className="mt-4"
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={components}
        pagination={false}
        scroll={{ x: true }}
      />
      {editing && (
        <ComponentEditor
          component={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
};

export default ComponentsPage;
