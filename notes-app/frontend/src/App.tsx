import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query'
import { useState } from 'react'
import { Form, Input, Button, message, Empty, Alert, Table, Modal, Popconfirm, type TableColumnsType } from 'antd' // 🆕 知识点1/2/3/4/5
import axios from 'axios' // 🆕 知识点2：用 isAxiosError 判断错误类型
import { getNotes, deleteNote, createNote, updateNote, type Note } from '../services/note.api.ts'

// 🆕 知识点2 +改进：集中维护「后端错误码 code → 前端友好文案」
// 要本地化 / 统一语气，只改这一个地方。分类依据来自后端的 code，文案由前端统一控制。
const ERROR_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: '输入不合法，请检查后重试',
  INVALID_ID: '请求的笔记 ID 不合法',
  INVALID_QUERY: '查询参数不合法',
  NOT_FOUND: '这条笔记不存在或已被删除',
  INTERNAL_ERROR: '服务器出了点问题，请稍后再试',
}

// 从错误对象里安全地取出「给用户看的」错误信息
function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // 后端统一错误结构：{ error: { message, code } }
    const backendError = error.response?.data?.error
    const code: string | undefined = backendError?.code

    // ① 优先用后端 code 查集中映射（语气 / 本地化统一）
    const mappedByCode = code ? ERROR_MESSAGES[code] : undefined
    if (mappedByCode) return mappedByCode

    // ② 没匹配到 code，就用后端返回的原文 message
    if (backendError?.message) return backendError.message

    // ③ 没有 response = 请求根本没到后端（网络断 / 后端没起）→ 给友好中文提示
    if (!error.response) return '无法连接服务器，请检查网络或稍后再试'

    // ④ 其他 axios 错误，退回它自带的 message
    return error.message
  }
  // ⑤ 非 axios 错误，兜底 fallback
  return '发生未知错误'
}

function App() {
  const queryClient = useQueryClient()
  const [form] = Form.useForm() // 知识点1：新增表单的状态交给 AntD Form 管

  // 🟣 知识点4：分页状态（page/limit 由 Table 的分页控件驱动）
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // 正在编辑的笔记：用来控制编辑 Modal 的开关和内容
  const [editingNote, setEditingNote] = useState<Note | null>(null)

  // ⚛️ useQuery：queryKey 带上 page/limit，它们一变就自动重新请求
  const { data, isError, error, isFetching } = useQuery({
    queryKey: ['notes', page, limit],
    queryFn: () => getNotes({ page, limit }),
    placeholderData: keepPreviousData, // 🟣 知识点4：换页时先保留上一页，避免闪空
  })

  const notes = data?.data ?? [] // 当前页的数据
  const total = data?.pagination.total ?? 0 // 总条数（给分页控件算总页数）

  // ⚛️ DELETE
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
    onError: (error) => {
      console.error('Delete failed:', error)
      message.error(getErrorMessage(error)) // 知识点2：弹后端真实原因
    }
  })

  // ⚛️ CREATE
  const createMutation = useMutation({
    mutationFn: (data: { title: string; content: string }) => createNote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      form.resetFields() // 知识点1：成功后清空新增表单
    },
    onError: (error) => {
      console.error('Create failed:', error)
      message.error(getErrorMessage(error))
    }
  })

  // ⚛️ UPDATE
  const updateMutation = useMutation({
    mutationFn: (data: { id: number; title: string; content: string }) =>
      updateNote(data.id, { title: data.title, content: data.content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      setEditingNote(null) // 成功后关闭编辑 Modal
    },
    onError: (error) => {
      console.error('Update failed:', error)
      message.error(getErrorMessage(error))
    }
  })

  // 🟣 知识点4：Table 的列定义（标题 / 内容 / 操作）
  const columns: TableColumnsType<Note> = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '内容', dataIndex: 'content', key: 'content' },
    {
      title: '操作',
      key: 'actions',
      render: (_, note) => (
        <>
          <Button size="small" onClick={() => setEditingNote(note)}>Edit</Button>
          {/* 🆕 知识点5：Popconfirm 包住删除按钮 —— 点「删除」才真正删，防误删 */}
          <Popconfirm
            title="确定删除这条笔记吗？"
            description="删除后无法恢复"
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            onConfirm={() => deleteMutation.mutate(note.id)}
          >
            <Button size="small" danger style={{ marginLeft: 8 }}>
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ]

  // 🆕 知识点3：Error —— 整页加载失败，用 Alert 显示（经 code 映射的）真实原因
  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        message="加载笔记失败"
        description={getErrorMessage(error)}
      />
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1>Notes</h1>

      {/* 知识点1：AntD Form + rules —— 前端校验，校验没过请求根本不发 */}
      <Form
        form={form}
        layout="inline"
        style={{ marginBottom: 16 }}
        onFinish={(values: { title: string; content?: string }) => {
          createMutation.mutate({ title: values.title, content: values.content ?? '' })
        }}
      >
        <Form.Item
          name="title"
          rules={[
            { required: true, message: '标题不能为空' },
            { whitespace: true, message: '标题不能只有空格' },
          ]}
        >
          <Input placeholder="Title" />
        </Form.Item>

        <Form.Item name="content">
          <Input placeholder="Content" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">Add Note</Button>
        </Form.Item>
      </Form>

      {/* 🟣 知识点4：Table + 服务端分页；知识点3：loading 转圈 + 空状态 */}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={notes}
        loading={isFetching}
        locale={{ emptyText: <Empty description="还没有任何笔记，快新建一条吧" /> }}
        pagination={{
          current: page,
          pageSize: limit,
          total, // 关键：让分页控件知道一共多少条 → 才能算出多少页
          showSizeChanger: true,
          onChange: (newPage, newPageSize) => {
            setPage(newPage) // 换页 → 更新 state → queryKey 变 → 自动重新请求
            setLimit(newPageSize)
          },
        }}
      />

      {/* 知识点4：编辑用 Modal（把原来的行内编辑搬进弹窗）*/}
      <Modal
        title="编辑笔记"
        open={!!editingNote}
        okText="保存"
        cancelText="取消"
        confirmLoading={updateMutation.isPending}
        onOk={() => { if (editingNote) updateMutation.mutate(editingNote) }}
        onCancel={() => setEditingNote(null)}
      >
        {editingNote && (
          <>
            <Input
              value={editingNote.title}
              onChange={e => setEditingNote({ ...editingNote, title: e.target.value })}
              placeholder="Title"
              style={{ marginBottom: 8 }}
            />
            <Input
              value={editingNote.content}
              onChange={e => setEditingNote({ ...editingNote, content: e.target.value })}
              placeholder="Content"
            />
          </>
        )}
      </Modal>
    </div>
  )
}

export default App
