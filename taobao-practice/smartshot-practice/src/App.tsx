import { 
  Form, Table, Button, Input, Modal, Card, Tag,
  Select, DatePicker, Tabs, message, Spin, Skeleton, Space, Tooltip, Popconfirm, Drawer
} from 'antd';
import { useState } from 'react';

const data = [
  { key: 1, name: '张德培', age: 25, city: '北京' },
  { key: 2, name: '李娜', age: 30, city: '上海' },
  { key: 3, name: '郑钦文', age: 22, city: '广州' },
]

const cityColors: Record<string, string> = {
  '北京': 'blue',
  '上海': 'green',
  '广州': 'orange',
  '未知': 'default',
}

function App() {
  const [table_data, SetTableData] = useState(data);
  const [isOpen, setIsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  // 模拟loading
  const simulateLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  }

  // 模拟skeleton
  const simulateSkeleton = () => {
    setShowSkeleton(true);
    setTimeout(() => setShowSkeleton(false), 2000);
  }

  const onFinish = (values: any) => {
    const newRow = {
      key: table_data.length + 1,
      name: values.name,
      age: values.age,
      city: values.city || '未知',
    };
    SetTableData([...table_data, newRow]);
    messageApi.success('添加成功！');   // message 用法
  }

  const handleDelete = (key: number) => {
    SetTableData(table_data.filter(row => row.key !== key));
    messageApi.error('已删除');
  }

  const columns = [
    { title: '名字', dataIndex: 'name' },
    { title: '年龄', dataIndex: 'age' },
    {
      title: '城市',
      dataIndex: 'city',
      // Tag 用法：根据城市显示不同颜色
      render: (city: string) => (
        <Tag color={cityColors[city] || 'default'}>{city}</Tag>
      )
    },
    {
      title: '操作',
      render: (_: any, record: any) => (
        // Space 用法：让按钮之间有间距，不用写margin
        <Space>
          <Tooltip title="点击查看详情">
            <Button type="primary" onClick={() => {
              setSelectedRow(record);
              setIsOpen(true);
            }}>查看</Button>
          </Tooltip>

          <Button onClick={() => {
            setSelectedRow(record);
            setIsDrawerOpen(true);
          }}>编辑</Button>

          {/* Popconfirm 用法：删除前弹确认，比直接删安全 */}
          <Popconfirm
            title="确定删除？"
            onConfirm={() => handleDelete(record.key)}
            okText="删"
            cancelText="算了"
          >
            <Button danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  const tabItems = [
    {
      key: '1',
      label: '球员列表',
      children: <Table columns={columns} dataSource={table_data} />
    },
    {
      key: '2',
      label: '卡片视图',
      children: (
        <Space wrap>
          {table_data.map((row) => (
            // Skeleton 用法：数据没加载好时显示占位符
            showSkeleton
              ? <Skeleton key={row.key} style={{ width: 200 }} active />
              : (
                <Card title={row.name} key={row.key} style={{ width: 200 }}>
                  <p>年龄：{row.age}</p>
                  <p>城市：<Tag color={cityColors[row.city] || 'default'}>{row.city}</Tag></p>
                </Card>
              )
          ))}
        </Space>
      )
    },
    {
      key: '3',
      label: 'Loading演示',
      children: (
        // Spin 用法：包裹内容，loading时显示转圈
        <Spin spinning={loading}>
          <div style={{ padding: 50, background: '#f0f0f0', textAlign: 'center' }}>
            <p>这里是内容区域</p>
            <Button onClick={simulateLoading}>模拟加载2秒</Button>
            <br /><br />
            <Button onClick={simulateSkeleton}>模拟Skeleton 2秒</Button>
          </div>
        </Spin>
      )
    }
  ]

  return (
    <>
      {/* message 必须放这里，否则报错 */}
      {contextHolder}

      <div style={{ padding: 24 }}>
        {/* Tabs 用法：切换不同视图 */}
        <Tabs items={tabItems} />

        <Form 
          onFinish={onFinish} 
          layout="inline"         // inline让表单横排
          style={{ margin: '24px 0' }}
        >
          <Form.Item label="名字" name="name" rules={[{ required: true, message: '必填' }]}>
            <Input placeholder="输入名字" />
          </Form.Item>

          <Form.Item label="年龄" name="age" rules={[{ required: true, message: '必填' }]}>
            <Input placeholder="输入年龄" type="number" />
          </Form.Item>

          {/* Select 用法：下拉选择，比Input更规范 */}
          <Form.Item label="城市" name="city">
            <Select placeholder="选择城市" style={{ width: 120 }}>
              <Select.Option value="北京">北京</Select.Option>
              <Select.Option value="上海">上海</Select.Option>
              <Select.Option value="广州">广州</Select.Option>
            </Select>
          </Form.Item>

          {/* DatePicker 用法：时间选择器 */}
          <Form.Item label="入队日期" name="joinDate">
            <DatePicker />
          </Form.Item>

          <Button type="primary" htmlType="submit">提交</Button>
        </Form>
      </div>

      {/* Modal：弹窗查看详情 */}
      <Modal
        title="详细信息"
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        onOk={() => setIsOpen(false)}
      >
        <p>名字：{selectedRow?.name}</p>
        <p>年龄：{selectedRow?.age}</p>
        <p>城市：<Tag color={cityColors[selectedRow?.city] || 'default'}>{selectedRow?.city}</Tag></p>
      </Modal>

      {/* Drawer：侧边栏编辑，适合表单，比Modal空间更大 */}
      <Drawer
        title="编辑球员"
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        width={400}
      >
        <p>这里放编辑表单</p>
        <p>当前编辑：{selectedRow?.name}</p>
      </Drawer>

      <div className="bg-red-500 text-while p-4">
        tailwind test
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md w-50%">
        <h2 className="text-xl font-bold">标题</h2>
        <p className="text-gray-600 mt-2">内容</p>
      </div>

    </>
  )
}

export default App
