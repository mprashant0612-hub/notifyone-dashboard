import React, { useState } from 'react';
import { Alert, Button, Drawer, Input, Space, Typography } from 'antd';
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
            <Button
              type="primary"
              loading={busy}
              disabled={previews === null}
              onClick={save}
            >
              Save
            </Button>
            <Typography.Text type="secondary">
              Saving changes every email that uses it. Preview first.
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
