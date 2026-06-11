import { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Space,
  message,
  Row,
  Col,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../services/api';

const { Option } = Select;
const { TextArea } = Input;

const ApplicationCreate = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [tigers, setTigers] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTigers();
  }, []);

  const fetchTigers = async () => {
    try {
      const response = await api.get('/tigers');
      setTigers(response.data.filter((t: any) => t.status === 'healthy'));
    } catch (error) {
      // 错误已处理
    }
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        tigerId: values.tigerId,
        sourceZoo: values.sourceZoo,
        targetZoo: values.targetZoo,
        purpose: values.purpose,
        remarks: values.remarks,
        estimatedDepartureDate: values.estimatedDepartureDate?.toISOString(),
        estimatedArrivalDate: values.estimatedArrivalDate?.toISOString(),
      };

      const response = await api.post('/applications', payload);
      message.success('申请创建成功');
      navigate(`/applications/${response.data.id}`);
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error(error.response.data?.message || '该老虎已有进行中的申请');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/applications')}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>新建调运申请</h2>
        </Space>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            sourceZoo: '广州动物园',
            targetZoo: '深圳动物园',
          }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="tigerId"
                label="选择老虎"
                rules={[{ required: true, message: '请选择老虎' }]}
              >
                <Select placeholder="请选择要调运的老虎">
                  {tigers.map((tiger) => (
                    <Option key={tiger.id} value={tiger.id}>
                      {tiger.name} ({tiger.tigerId}) - {tiger.gender === 'male' ? '公' : '母'} · {tiger.age}岁
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="sourceZoo"
                label="转出园"
                rules={[{ required: true, message: '请输入转出园' }]}
              >
                <Input placeholder="请输入转出动物园名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="targetZoo"
                label="转入园"
                rules={[{ required: true, message: '请输入转入园' }]}
              >
                <Input placeholder="请输入转入动物园名称" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="estimatedDepartureDate" label="预计出发日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="estimatedArrivalDate" label="预计到达日期">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="purpose" label="调运目的">
            <TextArea rows={3} placeholder="请说明调运目的，如联合繁殖、展览等" />
          </Form.Item>

          <Form.Item name="remarks" label="备注">
            <TextArea rows={3} placeholder="其他需要说明的事项" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                创建申请
              </Button>
              <Button onClick={() => navigate('/applications')}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ApplicationCreate;
