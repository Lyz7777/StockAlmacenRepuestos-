import React from 'react';
import { Card, Space, Typography } from 'antd';

const Placeholder = ({ title, note }) => (
  <Card>
    <Space direction="vertical">
      <Typography.Title level={3} style={{ margin: 0 }}>{title}</Typography.Title>
      <Typography.Paragraph>{note}</Typography.Paragraph>
    </Space>
  </Card>
);

export default Placeholder;
