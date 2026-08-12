import { useState } from 'react'
import { Form, Input, Button, Select, Steps } from 'antd'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'

// 🟡 JavaScript → 省份城市对应关系
const cityMap: Record<string, string[]> = {
  广东: ['广州', '深圳', '东莞'],
  浙江: ['杭州', '宁波', '温州'],
  四川: ['成都', '绵阳', '乐山'],
}

interface FormValues {
  name: string
  email: string
  skills: { province: string; city: string }[]
}

const steps = [
  { title: '基本信息' },
  { title: '技能清单' },
  { title: '确认提交' },
]

// 🔵 TypeScript → SkillRow的props类型
interface SkillRowProps {
  field: { key: number; name: number }
  remove: (index: number) => void
}

// ⚛️ React → 每一行单独抽成组件，这样useWatch才能监听"这一行"的province
function SkillRow({ field, remove }: SkillRowProps) {
  // 🐜 AntD → 在子组件里拿到父级form实例，不需要props传
  const form = Form.useFormInstance()

  // 🐜 AntD → 监听这一行的province字段
  const province = Form.useWatch(['skills', field.name, 'province'], form)

  // 🟡 JavaScript → 查城市列表，没选省份就空数组
  const cities = cityMap[province] ?? []

  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>

      {/* 省份下拉 */}
      <Form.Item name={[field.name, 'province']}>
        <Select
          placeholder="省份"
          style={{ width: 100 }}
          options={Object.keys(cityMap).map(p => ({ label: p, value: p }))}
          // 🐜 AntD → 换省份时清空城市
          onChange={() => form.setFieldValue(['skills', field.name, 'city'], undefined)}
        />
      </Form.Item>

      {/* 城市下拉 */}
      <Form.Item name={[field.name, 'city']}>
        <Select
          placeholder={province ? '选城市' : '先选省份'}
          disabled={!province}
          style={{ width: 100 }}
          options={cities.map(c => ({ label: c, value: c }))}
        />
      </Form.Item>

      {/* 删除按钮 */}
      <MinusCircleOutlined
        style={{ marginTop: 8 }}
        onClick={() => remove(field.name)}
      />
    </div>
  )
}

function App() {
  const [form] = Form.useForm()
  const [currentStep, setCurrentStep] = useState(0)
  const [allValues, setAllValues] = useState<Partial<FormValues>>({})

  const handleNext = async () => {
    try {
      const values = await form.validateFields()
      setAllValues((prev) => ({ ...prev, ...values }))
      setCurrentStep((prev) => prev + 1)
    } catch (error) {
      console.log('验证失败', error)
    }
  }

  const handlePrev = () => {
    setCurrentStep((prev) => prev - 1)
  }

  const handleSubmit = () => {
    console.log('最终提交：', allValues)
  }

  return (
    <div style={{ padding: 40, maxWidth: 600 }}>

      <Steps current={currentStep} items={steps} style={{ marginBottom: 40 }} />

      <Form form={form} layout="vertical">

        {/* Step 1：基本信息 */}
        {currentStep === 0 && (
          <>
            <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
              <Input placeholder="请输入姓名" />
            </Form.Item>

            <Form.Item name="email" label="邮箱" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}>
              <Input placeholder="请输入邮箱" />
            </Form.Item>
          </>
        )}

        {/* Step 2：省份城市 */}
        {currentStep === 1 && (
          <Form.List name="skills">
            {(fields, { add, remove }) => (
              <>
                {/* ⚛️ React → 每一行用SkillRow，useWatch在里面监听自己那行 */}
                {fields.map((field) => (
                  <SkillRow key={field.key} field={field} remove={remove} />
                ))}

                <Button type="dashed" onClick={() => add()} icon={<PlusOutlined />}>
                  添加一行
                </Button>
              </>
            )}
          </Form.List>
        )}

        {/* Step 3：确认信息 */}
        {currentStep === 2 && (
          <div>
            <p>姓名：{allValues.name}</p>
            <p>邮箱：{allValues.email}</p>
            {allValues.skills?.map((s, i) => (
              <p key={i}>{s.province} — {s.city}</p>
            ))}
          </div>
        )}

      </Form>

      <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
        {currentStep > 0 && <Button onClick={handlePrev}>上一步</Button>}
        {currentStep < steps.length - 1 && <Button type="primary" onClick={handleNext}>下一步</Button>}
        {currentStep === steps.length - 1 && <Button type="primary" onClick={handleSubmit}>提交</Button>}
      </div>

    </div>
  )
}

export default App
