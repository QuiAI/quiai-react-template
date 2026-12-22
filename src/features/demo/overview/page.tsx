import React from 'react'
import { useRouter } from '@tanstack/react-router'
import { navigateHref } from '@/hooks/common/router'
import { ArrowRight, BarChart3, CheckSquare, Layers, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

const cards = [
  {
    title: '数据分析',
    desc: '二级嵌套路由示例，演示面包屑、页签与布局联动。',
    to: '/demo/analytics',
    icon: BarChart3,
  },
  {
    title: '任务列表',
    desc: '三级嵌套路由示例（嵌套路由示例 / 三级菜单 / 任务列表）。',
    to: '/demo/nested/tasks',
    icon: CheckSquare,
  },
  {
    title: '偏好设置',
    desc: '三级嵌套路由示例，展示表单排版与语义 Token。',
    to: '/demo/nested/settings',
    icon: SlidersHorizontal,
  },
] as const

export default function DemoOverviewPage() {
  const router = useRouter()
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Layers className="size-3.5" />
          <span>嵌套路由示例 / 概览面板</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">概览面板</h1>
        <p className="text-sm text-muted-foreground">
          点击下方卡片或左侧菜单，验证二级、三级路由切换、面包屑路径与多页签缓存。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <section
              key={card.to}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground"
            >
              <div className="flex flex-col gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                  <Icon className="size-4" />
                </div>
                <h2 className="text-base font-semibold tracking-tight">{card.title}</h2>
                <p className="text-sm text-muted-foreground">{card.desc}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => void navigateHref(router, card.to)}
              >
                进入页面
                <ArrowRight data-icon="inline-end" />
              </Button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
