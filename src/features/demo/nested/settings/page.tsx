import React, { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

export default function DemoNestedSettingsPage() {
  const [compact, setCompact] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [notify, setNotify] = useState(true)

  const items = [
    {
      id: 'compact',
      title: '紧凑数据密度',
      desc: '缩小列表行距与卡片内边距，适合大屏信息密集场景。',
      checked: compact,
      onChange: setCompact,
    },
    {
      id: 'refresh',
      title: '自动刷新统计',
      desc: '每 5 分钟静默同步一次工作台指标数据。',
      checked: autoRefresh,
      onChange: setAutoRefresh,
    },
    {
      id: 'notify',
      title: '桌面通知提醒',
      desc: '在关键审批与任务状态变更时弹出提示。',
      checked: notify,
      onChange: setNotify,
    },
  ]

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <SlidersHorizontal className="size-3.5" />
          <span>嵌套路由示例 / 三级菜单 / 偏好设置</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">偏好设置</h1>
        <p className="text-sm text-muted-foreground">
          三级嵌套路由叶子节点示例，展示 shadcn/ui 设置表单的克制层次。
        </p>
      </div>

      <section className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex flex-col gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-4 ${
                idx > 0 ? 'border-t border-border pt-4' : ''
              }`}
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{item.title}</span>
                <span className="text-xs text-muted-foreground">{item.desc}</span>
              </div>
              <Switch
                aria-label={item.title}
                checked={item.checked}
                onCheckedChange={item.onChange}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end border-t border-border pt-4">
          <Button size="sm" onClick={() => toast.success('偏好设置已保存（本地演示）')}>
            保存设置
          </Button>
        </div>
      </section>
    </div>
  )
}
