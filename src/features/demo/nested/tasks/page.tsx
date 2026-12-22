import React, { useState } from 'react'
import { CheckSquare } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'

interface DemoTask {
  id: string
  title: string
  tag: string
  done: boolean
}

const initialTasks: DemoTask[] = [
  {
    id: 'T-01',
    title: '统一 quiai-registry 与模板的 shadcn Zinc Token',
    tag: '设计系统',
    done: true,
  },
  { id: 'T-02', title: '接入 MSW v2 模拟鉴权与错误调试接口', tag: '工程化', done: true },
  { id: 'T-03', title: '验证三级嵌套路由的面包屑与页签缓存', tag: '路由', done: false },
  { id: 'T-04', title: '按需安装 card / field / separator 原语', tag: '组件', done: false },
]

export default function DemoNestedTasksPage() {
  const [tasks, setTasks] = useState(initialTasks)

  function toggleTask(id: string) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <CheckSquare className="size-3.5" />
          <span>嵌套路由示例 / 三级菜单 / 任务列表</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">任务列表</h1>
        <p className="text-sm text-muted-foreground">
          三级嵌套路由叶子节点示例，勾选状态会在切换页签或路由时体现。
        </p>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        {tasks.map((task, idx) => (
          <label
            key={task.id}
            className={`flex cursor-pointer items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/50 ${
              idx > 0 ? 'border-t border-border' : ''
            }`}
          >
            <Checkbox checked={task.done} onCheckedChange={() => toggleTask(task.id)} />
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {task.id}
            </span>
            <span
              className={`flex-1 text-sm ${
                task.done ? 'text-muted-foreground line-through' : 'font-medium text-foreground'
              }`}
            >
              {task.title}
            </span>
            <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {task.tag}
            </span>
          </label>
        ))}
      </section>
    </div>
  )
}
