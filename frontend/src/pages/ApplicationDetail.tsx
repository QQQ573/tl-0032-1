import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Timeline,
  List,
  Upload,
  Modal,
  Input,
  message,
  Row,
  Col,
} from 'antd';
import {
  ArrowLeftOutlined,
  UploadOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  EnvironmentOutlined,
  FileOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

const { TextArea } = Input;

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

const ApplicationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [application, setApplication] = useState<any>(null);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [gpsTracks, setGpsTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [quarantineReport, setQuarantineReport] = useState('');
  const [quarantineModalVisible, setQuarantineModalVisible] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');

  const fetchApplication = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await api.get(`/applications/${id}`);
      setApplication(response.data);
    } catch (error) {
      // 错误已处理
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchAttachments = useCallback(async () => {
    if (!id) return;
    try {
      const response = await api.get('/attachments', { params: { applicationId: id } });
      setAttachments(response.data);
    } catch (error) {
      // 错误已处理
    }
  }, [id]);

  const fetchGpsTracks = useCallback(async () => {
    if (!id) return;
    try {
      const response = await api.get(`/gps/${id}/tracks`);
      setGpsTracks(response.data);
    } catch (error) {
      // 错误已处理
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
    fetchAttachments();
    fetchGpsTracks();
  }, [fetchApplication, fetchAttachments, fetchGpsTracks]);

  const handleSubmit = async () => {
    if (!id) return;
    try {
      await api.post(`/applications/${id}/submit`);
      message.success('已提交检疫');
      fetchApplication();
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('数据版本冲突，请刷新后重试');
        fetchApplication();
      }
    }
  };

  const handleQuarantineApproval = async (passed: boolean) => {
    if (!id || !application) return;
    try {
      await api.post(`/applications/${id}/quarantine`, {
        version: application.version,
        quarantineReport,
        passed,
      });
      message.success(passed ? '检疫通过' : '检疫未通过');
      setQuarantineModalVisible(false);
      setQuarantineReport('');
      fetchApplication();
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('并发操作冲突，请刷新后重试');
        fetchApplication();
      }
    }
  };

  const handleApprove = async () => {
    if (!id || !application) return;
    try {
      await api.post(`/applications/${id}/approve`, {
        version: application.version,
        approvalComment,
      });
      message.success('审批通过');
      fetchApplication();
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('并发审批冲突，请刷新后重试');
        fetchApplication();
      }
    }
  };

  const handleReject = async () => {
    if (!id || !application || !rejectReason) return;
    try {
      await api.post(`/applications/${id}/reject`, {
        version: application.version,
        rejectReason,
      });
      message.success('已驳回');
      setRejectModalVisible(false);
      setRejectReason('');
      fetchApplication();
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('并发操作冲突，请刷新后重试');
        fetchApplication();
      }
    }
  };

  const handleComplete = async () => {
    if (!id) return;
    try {
      await api.post(`/applications/${id}/complete`);
      message.success('调运已完成');
      fetchApplication();
    } catch (error) {
      // 错误已处理
    }
  };

  const handleMockGps = async () => {
    if (!id) return;
    try {
      await api.post(`/gps/${id}/mock`);
      message.success('GPS轨迹已录入');
      fetchGpsTracks();
      fetchApplication();
    } catch (error) {
      // 错误已处理
    }
  };

  const uploadProps = {
    name: 'file',
    action: `/api/attachments/${id}/upload`,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    onChange(info: any) {
      if (info.file.status === 'done') {
        message.success(`${info.file.name} 上传成功`);
        fetchAttachments();
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} 上传失败`);
      }
    },
  };

  const getTimelineItems = () => {
    if (!application) return [];
    const items = [];
    
    items.push({
      color: 'blue',
      children: (
        <div>
          <p><strong>创建申请</strong></p>
          <p style={{ color: '#999', fontSize: 12 }}>{dayjs(application.createdAt).format('YYYY-MM-DD HH:mm')}</p>
        </div>
      ),
    });

    if (application.status !== 'draft') {
      items.push({
        color: application.status === 'rejected' && !application.quarantineDate ? 'red' : 'blue',
        children: (
          <div>
            <p><strong>提交检疫</strong></p>
            <p style={{ color: '#999', fontSize: 12 }}>
              {application.quarantineDate ? dayjs(application.quarantineDate).format('YYYY-MM-DD HH:mm') : '待处理'}
            </p>
          </div>
        ),
      });
    }

    if (application.quarantineDate || application.status === 'pending_approval' || 
        application.status === 'in_transit' || application.status === 'completed') {
      items.push({
        color: application.status === 'rejected' && !application.approvalDate ? 'red' : 'blue',
        children: (
          <div>
            <p><strong>检疫完成</strong></p>
            <p style={{ color: '#999', fontSize: 12 }}>
              {application.quarantineDate ? dayjs(application.quarantineDate).format('YYYY-MM-DD HH:mm') : '待处理'}
            </p>
          </div>
        ),
      });
    }

    if (application.status === 'in_transit' || application.status === 'completed') {
      items.push({
        color: 'blue',
        children: (
          <div>
            <p><strong>审批通过 · 开始运输</strong></p>
            <p style={{ color: '#999', fontSize: 12 }}>
              {application.actualDepartureDate ? dayjs(application.actualDepartureDate).format('YYYY-MM-DD HH:mm') : '-'}
            </p>
          </div>
        ),
      });
    }

    if (application.status === 'completed') {
      items.push({
        color: 'green',
        children: (
          <div>
            <p><strong>调运完成</strong></p>
            <p style={{ color: '#999', fontSize: 12 }}>
              {application.actualArrivalDate ? dayjs(application.actualArrivalDate).format('YYYY-MM-DD HH:mm') : '-'}
            </p>
          </div>
        ),
      });
    }

    if (application.status === 'rejected') {
      items.push({
        color: 'red',
        children: (
          <div>
            <p><strong>已驳回</strong></p>
            <p style={{ color: '#999', fontSize: 12 }}>原因：{application.rejectReason || '未提供'}</p>
          </div>
        ),
      });
    }

    return items;
  };

  const canEdit = application?.status === 'draft' && (user?.role === 'admin' || user?.role === 'vet');
  const canSubmit = application?.status === 'draft' && (user?.role === 'admin' || user?.role === 'vet');
  const canQuarantine = application?.status === 'pending_quarantine' && user?.role === 'vet';
  const canApprove = application?.status === 'pending_approval' && user?.role === 'approver';
  const canReject = (application?.status === 'pending_quarantine' && user?.role === 'vet') ||
                    (application?.status === 'pending_approval' && user?.role === 'approver');
  const canComplete = application?.status === 'in_transit' && (user?.role === 'admin' || user?.role === 'vet');
  const canUpload = (user?.role === 'admin' || user?.role === 'vet');

  if (!application) {
    return <Card loading={true} />;
  }

  return (
    <div>
      <div className="page-header">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/applications')}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>
            调运申请详情
            <Tag color={statusColors[application.status]} style={{ marginLeft: 12 }}>
              {statusLabels[application.status]}
            </Tag>
          </h2>
        </Space>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchApplication}>
            刷新
          </Button>
          
          {canSubmit && (
            <Button type="primary" onClick={handleSubmit}>
              提交检疫
            </Button>
          )}
          
          {canQuarantine && (
            <Button type="primary" onClick={() => setQuarantineModalVisible(true)}>
              检疫处理
            </Button>
          )}
          
          {canApprove && (
            <Button type="primary" onClick={handleApprove}>
              审批通过
            </Button>
          )}
          
          {canReject && (
            <Button danger onClick={() => setRejectModalVisible(true)}>
              驳回
            </Button>
          )}
          
          {canComplete && (
            <Button type="primary" onClick={handleComplete}>
              完成调运
            </Button>
          )}

          {application.status === 'in_transit' && (
            <Button onClick={handleMockGps} icon={<EnvironmentOutlined />}>
              模拟GPS上报
            </Button>
          )}
        </Space>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="基本信息" style={{ marginBottom: 16 }}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="申请编号">{application.applicationNo}</Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={statusColors[application.status]}>
                  {statusLabels[application.status]}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="老虎名称">{application.tiger?.name}</Descriptions.Item>
              <Descriptions.Item label="老虎编号">{application.tiger?.tigerId}</Descriptions.Item>
              <Descriptions.Item label="转出园">{application.sourceZoo}</Descriptions.Item>
              <Descriptions.Item label="转入园">{application.targetZoo}</Descriptions.Item>
              <Descriptions.Item label="预计出发">
                {application.estimatedDepartureDate 
                  ? dayjs(application.estimatedDepartureDate).format('YYYY-MM-DD') 
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="预计到达">
                {application.estimatedArrivalDate 
                  ? dayjs(application.estimatedArrivalDate).format('YYYY-MM-DD') 
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="调运目的">{application.purpose || '-'}</Descriptions.Item>
              <Descriptions.Item label="运输车辆">{application.transportVehicle || '-'}</Descriptions.Item>
              <Descriptions.Item label="运输人员">{application.transporter || '-'}</Descriptions.Item>
              <Descriptions.Item label="版本号">v{application.version}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="状态流转" style={{ marginBottom: 16 }}>
            <Timeline items={getTimelineItems()} />
          </Card>

          {application.status === 'in_transit' && (
            <Card title="GPS轨迹" extra={
              <Button size="small" onClick={handleMockGps} icon={<EnvironmentOutlined />}>
                模拟上报
              </Button>
            }>
              {gpsTracks.length > 0 ? (
                <List
                  size="small"
                  dataSource={gpsTracks.slice(0, 10)}
                  renderItem={(item: any) => (
                    <List.Item>
                      <Space>
                        <EnvironmentOutlined style={{ color: '#1890ff' }} />
                        <span>
                          纬度: {item.latitude}, 经度: {item.longitude}
                        </span>
                        <span style={{ color: '#999' }}>
                          {dayjs(item.timestamp).format('HH:mm:ss')}
                        </span>
                      </Space>
                    </List.Item>
                  )}
                />
              ) : (
                <p style={{ color: '#999' }}>暂无GPS轨迹数据</p>
              )}
            </Card>
          )}
        </Col>

        <Col span={8}>
          <Card 
            title="附件管理" 
            extra={canUpload && (
              <Upload {...uploadProps} showUploadList={false}>
                <Button size="small" icon={<UploadOutlined />}>
                  上传
                </Button>
              </Upload>
            )}
          >
            {attachments.length > 0 ? (
              <List
                size="small"
                dataSource={attachments}
                renderItem={(item: any) => (
                  <List.Item
                    actions={[
                      <a 
                        key="download" 
                        href={item.downloadUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                      >
                        <DownloadOutlined /> 下载
                      </a>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<FileOutlined style={{ fontSize: 20, color: '#1890ff' }} />}
                      title={item.originalName}
                      description={`${(item.size / 1024).toFixed(1)} KB · ${dayjs(item.createdAt).format('MM-DD HH:mm')}`}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <p style={{ color: '#999', textAlign: 'center' }}>暂无附件</p>
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="驳回申请"
        open={rejectModalVisible}
        onOk={handleReject}
        onCancel={() => setRejectModalVisible(false)}
        okText="确认驳回"
        okButtonProps={{ danger: true }}
      >
        <p>请输入驳回原因：</p>
        <TextArea
          rows={4}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="请详细说明驳回原因..."
        />
      </Modal>

      <Modal
        title="检疫处理"
        open={quarantineModalVisible}
        onCancel={() => setQuarantineModalVisible(false)}
        footer={[
          <Button key="back" onClick={() => setQuarantineModalVisible(false)}>
            取消
          </Button>,
          <Button key="reject" danger onClick={() => handleQuarantineApproval(false)}>
            检疫不通过
          </Button>,
          <Button key="submit" type="primary" onClick={() => handleQuarantineApproval(true)}>
            检疫通过
          </Button>,
        ]}
      >
        <p>请填写检疫报告：</p>
        <TextArea
          rows={6}
          value={quarantineReport}
          onChange={(e) => setQuarantineReport(e.target.value)}
          placeholder="请填写详细的检疫报告..."
        />
      </Modal>
    </div>
  );
};

export default ApplicationDetail;
