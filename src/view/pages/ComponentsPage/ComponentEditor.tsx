import React, { useState } from 'react';
import {
  Alert,
  Button,
  Drawer,
  Input,
  Popconfirm,
  Space,
  Tag,
  Typography,
} from 'antd';
import { toast } from 'react-toastify';
import EmailPreview from '../CommunicationTemplate/EmailPreview';
import {
  ComponentPreview,
  createComponent,
  EmailComponent,
  errorMessage,
  previewComponent,
  saveComponent,
} from './api';

export const includeTag = (name: string) => `{% include "${name}" %}`;

const emails = (count: number) => (count === 1 ? '1 email' : `${count} emails`);

const NEW_CONTENT = `<mj-section>
  <mj-column>
    <mj-text>Write the shared part here</mj-text>
  </mj-column>
</mj-section>
`;

interface ComponentEditorProps {
  // Absent for a new component.
  component?: EmailComponent;
  onClose: () => void;
  onSaved: () => void;
}

const ComponentEditor: React.FC<ComponentEditorProps> = ({
  component,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState(component?.name || '');
  const [description, setDescription] = useState(component?.description || '');
  const [content, setContent] = useState(component?.content || NEW_CONTENT);
  const [previews, setPreviews] = useState<ComponentPreview[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const affected = (component?.used_by || []).map(
    (email) => `${email.app_name} / ${email.event_name}`
  );

  const run = (request: Promise<unknown>) => {
    setBusy(true);
    setError('');
    request
      .catch((reason: any) => setError(errorMessage(reason)))
      .finally(() => setBusy(false));
  };

  const create = () =>
    run(
      createComponent(name.trim(), content, description).then(() => {
        toast.success(`Component ${name} created`);
        onSaved();
      })
    );

  const preview = () =>
    run(previewComponent(component!.id, content).then(setPreviews));

  const save = () =>
    run(
      saveComponent(component!.id, content, description).then(() => {
        toast.success(`Component ${name} saved`);
        onSaved();
      })
    );

  return (
    <Drawer
      title={component ? `Component: ${component.name}` : 'New component'}
      width="70%"
      visible
      onClose={onClose}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        {affected.length > 0 && (
          <Alert
            type="warning"
            showIcon
            message={`A change here also changes ${emails(affected.length)}`}
            description={affected.map((email) => (
              <Tag key={email}>{email}</Tag>
            ))}
          />
        )}
        <Input
          addonBefore="Name"
          placeholder="For example: header"
          value={name}
          disabled={!!component}
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          addonBefore="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        {name && (
          <Typography.Text type="secondary">
            Use it in an email with{' '}
            <Typography.Text code copyable>
              {includeTag(name)}
            </Typography.Text>
          </Typography.Text>
        )}
        <Input.TextArea
          aria-label="Content"
          autoSize={{ minRows: 8, maxRows: 20 }}
          style={{ fontFamily: 'monospace' }}
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            setPreviews(null);
          }}
        />
        {error && <Alert showIcon type="error" message={error} />}
        {component ? (
          <Space>
            <Button loading={busy} onClick={preview}>
              Preview
            </Button>
            <Popconfirm
              title={
                affected.length ? (
                  <>
                    This changes {emails(affected.length)}:
                    {affected.map((email) => (
                      <div key={email}>{email}</div>
                    ))}
                  </>
                ) : (
                  'No email uses it yet. Save?'
                )
              }
              okText="Save"
              disabled={previews === null}
              onConfirm={save}
            >
              <Button
                type="primary"
                loading={busy}
                disabled={previews === null}
              >
                Save
              </Button>
            </Popconfirm>
            <Typography.Text type="secondary">
              Preview to enable Save.
            </Typography.Text>
          </Space>
        ) : (
          <Button
            type="primary"
            loading={busy}
            disabled={!name.trim() || !content.trim()}
            onClick={create}
          >
            Create
          </Button>
        )}
        {previews?.length === 0 && (
          <Alert type="info" showIcon message="No email uses it yet." />
        )}
        {previews?.map((item) => (
          <div key={`${item.app_name}/${item.event_name}`}>
            <Typography.Title level={5}>
              {item.app_name} / {item.event_name}
            </Typography.Title>
            {item.error ? (
              <Alert type="warning" showIcon message={item.error} />
            ) : (
              <EmailPreview
                subject={item.subject || ''}
                html={item.content || ''}
              />
            )}
          </div>
        ))}
      </Space>
    </Drawer>
  );
};

export default ComponentEditor;
