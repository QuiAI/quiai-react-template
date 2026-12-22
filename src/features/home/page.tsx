import React, { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { navigateHref } from '@/hooks/common/router'
import { Activity, ArrowUpRight, CreditCard, DollarSign, Download, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/sdk/cn'

type RangeKey = '7d' | '30d' | '90d'

const ranges: { key: RangeKey; label: string }[] = [
  { key: '7d', label: '7 天' },
  { key: '30d', label: '30 天' },
  { key: '90d', label: '90 天' },
]

const statsByRange: Record<
  RangeKey,
  { title: string; value: string; delta: string; icon: typeof DollarSign }[]
> = {
  '7d': [
    { title: '总营收', value: '¥45,231.89', delta: '较上周 +12.4%', icon: DollarSign },
    { title: '新增订阅', value: '+2,350', delta: '较上周 +18.2%', icon: Users },
    { title: '订单量', value: '+1,284', delta: '较上周 +6.1%', icon: CreditCard },
    { title: '当前活跃', value: '+573', delta: '较一小时前 +42', icon: Activity },
  ],
  '30d': [
    { title: '总营收', value: '¥184,920.40', delta: '较上月 +20.1%', icon: DollarSign },
    { title: '新增订阅', value: '+8,920', delta: '较上月 +32.5%', icon: Users },
    { title: '订单量', value: '+12,234', delta: '较上月 +19.0%', icon: CreditCard },
    { title: '当前活跃', value: '+1,429', delta: '较上周 +201', icon: Activity },
  ],
  '90d': [
    { title: '总营收', value: '¥562,480.00', delta: '较上季 +28.7%', icon: DollarSign },
    { title: '新增订阅', value: '+24,610', delta: '较上季 +41.3%', icon: Users },
    { title: '订单量', value: '+36,892', delta: '较上季 +23.4%', icon: CreditCard },
    { title: '当前活跃', value: '+3,184', delta: '较上月 +412', icon: Activity },
  ],
}

const monthlyOverview: Record<RangeKey, { label: string; value: number }[]> = {
  '7d': [
    { label: '周一', value: 46 },
    { label: '周二', value: 68 },
    { label: '周三', value: 54 },
    { label: '周四', value: 82 },
    { label: '周五', value: 94 },
    { label: '周六', value: 61 },
    { label: '周日', value: 49 },
  ],
  '30d': [
    { label: '1月', value: 42 },
    { label: '2月', value: 64 },
    { label: '3月', value: 38 },
    { label: '4月', value: 76 },
    { label: '5月', value: 58 },
    { label: '6月', value: 89 },
    { label: '7月', value: 72 },
    { label: '8月', value: 66 },
    { label: '9月', value: 91 },
    { label: '10月', value: 53 },
    { label: '11月', value: 84 },
    { label: '12月', value: 96 },
  ],
  '90d': [
    { label: 'W1', value: 48 },
    { label: 'W2', value: 55 },
    { label: 'W3', value: 61 },
    { label: 'W4', value: 52 },
    { label: 'W5', value: 74 },
    { label: 'W6', value: 69 },
    { label: 'W7', value: 83 },
    { label: 'W8', value: 79 },
    { label: 'W9', value: 92 },
    { label: 'W10', value: 88 },
    { label: 'W11', value: 95 },
    { label: 'W12', value: 90 },
  ],
}

const recentSales = [
  { initials: 'ZM', name: '周明远', email: 'zhou.my@example.com', amount: '+¥1,999.00' },
  { initials: 'LQ', name: '林清禾', email: 'lin.qh@example.com', amount: '+¥399.00' },
  { initials: 'CS', name: '陈思源', email: 'chen.sy@example.com', amount: '+¥2,990.00' },
  { initials: 'WH', name: '吴浩然', email: 'wu.hr@example.com', amount: '+¥990.00' },
  { initials: 'SJ', name: '苏嘉琪', email: 'su.jq@example.com', amount: '+¥1,290.00' },
]

export default function HomePage() {
  const router = useRouter()
  const [range, setRange] = useState<RangeKey>('30d')
  const stats = statsByRange[range]
  const bars = monthlyOverview[range]

  return (
    <div data-testid="template-home" className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">工作台</h1>
          <p className="text-sm text-muted-foreground">
            shadcn/ui Zinc 风格仪表盘示例，点击右上角调色盘可实时切换布局与主题预设。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-border bg-muted p-0.5">
            {ranges.map((item) => (
              <Button
                key={item.key}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setRange(item.key)}
                className={cn(
                  'h-7 rounded-md px-3 py-1 text-xs font-medium transition-colors',
                  range === item.key
                    ? 'bg-background text-foreground shadow-xs hover:bg-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void navigateHref(router, '/demo/overview')}
          >
            嵌套路由示例
            <ArrowUpRight data-icon="inline-end" />
          </Button>
          <Button
            size="sm"
            onClick={() =>
              toast.success('已生成演示报表', {
                description: `统计周期：最近 ${ranges.find((r) => r.key === range)?.label}`,
              })
            }
          >
            <Download data-icon="inline-start" />
            导出报表
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <section
              key={stat.title}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-muted-foreground">{stat.title}</h2>
                <Icon className="size-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.delta}</p>
            </section>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold tracking-tight">营收趋势</h2>
              <p className="text-xs text-muted-foreground">按当前所选时间范围动态展示指标分布</p>
            </div>
            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {range.toUpperCase()}
            </span>
          </div>
          <div className="flex h-64 items-end gap-2 pt-4">
            {bars.map((bar) => (
              <div key={bar.label} className="group flex flex-1 flex-col items-center gap-2">
                <div className="flex h-52 w-full items-end">
                  <div
                    className="w-full rounded-t-sm bg-primary transition-all duration-300 group-hover:opacity-80"
                    style={{ height: `${bar.value}%` }}
                    title={`${bar.label}: ${bar.value}%`}
                  />
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">{bar.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 text-card-foreground lg:col-span-3">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold tracking-tight">近期订单</h2>
            <p className="text-xs text-muted-foreground">本月累计成交 265 笔活跃订单</p>
          </div>
          <div className="flex flex-col gap-4">
            {recentSales.map((sale) => (
              <div key={sale.email} className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground">
                  {sale.initials}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium leading-none">{sale.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{sale.email}</span>
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums">{sale.amount}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
