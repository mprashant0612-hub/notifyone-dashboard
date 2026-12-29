import React, { useEffect, useState } from 'react';
import { Select } from 'antd';
import { Link } from 'react-router-dom';
import { listComponents } from '../ComponentsPage/api';
import { includeTag } from '../ComponentsPage/ComponentEditor';

/** Adds the tag at the end of the email's body. */
export const insertComponent = (content: string, name: string): string => {
  const tag = includeTag(name);
  const end = Math.max(
    content.lastIndexOf('</mj-body>'),
    content.lastIndexOf('</body>')
  );
  return end === -1
    ? `${content}\n${tag}`
    : `${content.slice(0, end)}  ${tag}\n${content.slice(end)}`;
};

const InsertComponent = ({
  onInsert,
}: {
  onInsert: (name: string) => void;
}) => {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    listComponents()
      .then((components) => setNames(components.map((item) => item.name)))
      .catch(() => setNames([]));
  }, []);

  return (
    <>
      <Select
        placeholder="Add a component"
        value={null}
        style={{ width: '100%' }}
        onChange={(name: string | null) => name && onInsert(name)}
        options={names.map((name) => ({ label: name, value: name }))}
      />
      <Link to="/components">Manage components</Link>
    </>
  );
};

export default InsertComponent;
