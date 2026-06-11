import { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Select, Card, message } from 'antd';
import { PlusOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const { Option } = Select;

const statusColors: Record<string, string> = {
  draft: 'default',
  pending_quarantine: 'orange',
  pending_approval: 'gold',
  in_transit: 'blue',
  completed: 'green',
  rejected: 'red',
};

const statusLabels: Record<string, string> = {
  draft: '草稿',
  pending_quarantine: '待检疫',
  pending_approval: '待审批',
  in_transit: '运输中',
  completed: '已完成',
  rejected: '已驳回',
};

const ApplicationList = () => {
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter) {
        params.status = statusFilter;
      }
      const response = await api.get('/applications', { params });
      setApplications(response.data);
    } catch (error) {
      // 错误已处理
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const canCreate = user?.role === 'admin' || user?.role === 'vet';

  const columns = [
    {
      title: '申请编号',
      dataIndex: 'applicationNo',
      key: 'applicationNo',
      width: 180,
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: '老虎名称',
      dataIndex: ['tiger', 'name'],
      key: 'tigerName',
      width: 120,
    },
    {
      title: '老虎编号',
      dataIndex: ['tiger', 'tigerId'],
      key: 'tigerId',
      width: 120,
    },
    {
      title: '转出园',
      dataIndex: 'sourceZoo',
      key: 'sourceZoo',
      width: 120,
    },
    {
      title: '转入园',
      dataIndex: 'targetZoo',
      key: 'targetZoo',
      width: 120,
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
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/applications/${record.id}`)}
          >
            详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>调运申请列表</h2>
        <Space>
          <Select
            placeholder="筛选状态"
            allowClear
            style={{ width: 150 }}
            value={statusFilter}
            onChange={setStatusFilter}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Button icon={<ReloadOutlined />} onClick={fetchApplications}>
            刷新
          </Button>
          {canCreate && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/applications/create')}
            >
              新建申请
            </Button>
          )}
        </Space>
      </div>

      <Card>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={applications}
          columns={columns}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default ApplicationList;
