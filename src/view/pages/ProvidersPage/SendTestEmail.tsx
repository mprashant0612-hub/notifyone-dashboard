import React, { useState } from 'react';
import { Alert, Button, Divider, Input, Space, Typography } from 'antd';
import axios from 'axios';
import AppConfig from 'src/common/appConfig';

const SendTestEmail = ({ uniqueIdentifier }: { uniqueIdentifier: string }) => {
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const send = () => {
    setSending(true);
    setResult(null);
    axios
      .post(`${AppConfig.serverDomain}/dashboard/providers/email/test`, {
        unique_identifier: uniqueIdentifier,
        to: to.trim(),
        sender_address: from.trim(),
      })
      .then(() => setResult({ ok: true, message: `Test email sent to ${to}` }))
      .catch((error: any) =>
        setResult({
          ok: false,
          message:
            error?.response?.data?.error?.message || 'Could not send the email',
        })
      )
      .finally(() => setSending(false));
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Divider />
      <Typography.Text strong>Send a test email</Typography.Text>
      <Typography.Text type="secondary">
        Uses the saved settings, so save your changes first.
      </Typography.Text>
      <Input
        type="email"
        addonBefore="From"
        placeholder="An address this provider may send from"
        value={from}
        onChange={(event) => setFrom(event.target.value)}
      />
      <Input
        type="email"
        addonBefore="To"
        placeholder="Where to send it"
        value={to}
        onChange={(event) => setTo(event.target.value)}
      />
      <Button loading={sending} disabled={!to || !from} onClick={send}>
        Send test email
      </Button>
      {result && (
        <Alert
          showIcon
          type={result.ok ? 'success' : 'error'}
          message={result.message}
        />
      )}
    </Space>
  );
};

export default SendTestEmail;
