import React from 'react'
import { BarChart3 } from 'lucide-react'

const metrics = [
  { label: '页面访问量 (PV)', value: '128,492', share: 82 },
  { label: '独立访客 (UV)', value: '42,108', share: 64 },
  { label: '会话转化率', value: '4.82%', share: 48 },
  { label: '平均停留时长', value: '03:46', share: 71 },
]

export default function DemoAnalyticsPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <BarChart3 className="size-3.5" />
          <span>嵌套路由示例 / 数据分析</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">数据分析</h1>
        <p className="text-sm text-muted-foreground">
          二级菜单页面示例，全部配色与边框严格遵循 shadcn/ui Zinc 语义 Token。
        </p>
      </div>

      <section className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6 text-card-foreground">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold tracking-tight">核心渠道表现</h2>
          <p className="text-xs text-muted-foreground">基于模拟数据的进度分布预览</p>
        </div>
        <div className="flex flex-col gap-4">
          {metrics.map((item) => (
            <div key={item.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{item.label}</span>
                <span className="text-muted-foreground tabular-nums">{item.value}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${item.share}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
