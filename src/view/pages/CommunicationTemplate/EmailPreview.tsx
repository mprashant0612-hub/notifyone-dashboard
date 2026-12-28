import React, { useState } from 'react';
import { Radio } from 'antd';

export const EMAIL_PREVIEW_FRAME = 'email-preview-frame';

const WIDTHS = { desktop: '100%', mobile: '375px' };

interface EmailPreviewProps {
  subject: string;
  html: string;
}

/**
 * The rendered email in a frame of its own, so that its styles and the
 * dashboard's do not affect each other. Scripts in the email are not run.
 */
const EmailPreview: React.FC<EmailPreviewProps> = ({ subject, html }) => {
  const [device, setDevice] = useState<keyof typeof WIDTHS>('desktop');
  const [height, setHeight] = useState(400);

  const fitHeight = (frame: HTMLIFrameElement) => {
    const page = frame.contentDocument?.body;
    if (page) {
      setHeight(page.scrollHeight + 32);
    }
  };

  return (
    <div className="text-left">
      <div className="flex justify-between items-center mb-2">
        <span>
          <b>Subject:</b> {subject}
        </span>
        <Radio.Group
          size="small"
          value={device}
          onChange={(event) => setDevice(event.target.value)}
        >
          <Radio.Button value="desktop">Desktop</Radio.Button>
          <Radio.Button value="mobile">Mobile</Radio.Button>
        </Radio.Group>
      </div>
      <iframe
        // A new frame for each width, so the height is measured again.
        key={device}
        id={EMAIL_PREVIEW_FRAME}
        title="Email preview"
        sandbox="allow-same-origin"
        srcDoc={html}
        onLoad={(event) => fitHeight(event.currentTarget)}
        style={{
          width: WIDTHS[device],
          height,
          display: 'block',
          margin: '0 auto',
          border: '1px solid #d9d9d9',
          background: '#fff',
        }}
      />
    </div>
  );
};

export default EmailPreview;
