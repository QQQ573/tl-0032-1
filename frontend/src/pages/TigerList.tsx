import { useState, useEffect } from 'react';
import { Table, Button, Card, Tag, Space, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const statusColors: Record<string, string> = {
  healthy: 'green',
  quarantine: 'orange',
  sick: 'red',
  in_transit: 'blue',
};

const statusLabels: Record<string, string> = {
  healthy: '健康',
  quarantine: '检疫中',
  sick: '生病',
  in_transit: '运输中',
};

const TigerList = () => {
  const [loading, setLoading] = useState(false);
  const [tigers, setTigers] = useState<any[]>([]);
  const { user } = useAuthStore();

  const canCreate = user?.role === 'admin' || user?.role === 'vet';

  const fetchTigers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tigers');
      setTigers(response.data);
    } catch (error) {
      // 错误已处理
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTigers();
  }, []);

  const columns = [
    {
      title: '老虎编号',
      dataIndex: 'tigerId',
      key: 'tigerId',
      width: 130,
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: '名字',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '性别',
      dataIndex: 'gender',
      key: 'gender',
      width: 80,
      render: (gender: string) => (gender === 'male' ? '公' : '母'),
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
      width: 80,
      render: (age: number) => `${age} 岁`,
    },
    {
      title: '出生日期',
      dataIndex: 'birthDate',
      key: 'birthDate',
      width: 120,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '芯片编号',
      dataIndex: 'microchipId',
      key: 'microchipId',
      width: 150,
    },
    {
      title: '当前所在园',
      dataIndex: 'currentZoo',
      key: 'currentZoo',
      width: 130,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {statusLabels[status] || status}
        </Tag>
      ),
    },
    {
      title: '品种',
      dataIndex: 'breed',
      key: 'breed',
      width: 120,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>老虎档案</h2>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchTigers}>
            刷新
          </Button>
          {canCreate && (
            <Button type="primary" icon={<PlusOutlined />}>
              新增档案
            </Button>
          )}
        </Space>
      </div>

      <Card>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={tigers}
          columns={columns}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default TigerList;
