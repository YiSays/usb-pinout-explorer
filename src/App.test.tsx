import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('点击引脚后显示引脚详情和相关功能', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '引脚 A4，VBUS' }))

    expect(screen.getByRole('heading', { name: 'VBUS' })).toBeInTheDocument()
    expect(screen.getAllByText('基础供电').length).toBeGreaterThan(0)
    expect(screen.getByText('5V 默认；PD 协商后可变')).toBeInTheDocument()
  })

  it('选择功能后高亮并展示该功能的引脚集合', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /USB PD 协商/ }))

    expect(screen.getByRole('heading', { name: 'USB PD 协商' })).toBeInTheDocument()
    expect(screen.getAllByText('A5 · CC1').length).toBeGreaterThan(0)
    expect(screen.getAllByText('B5 · CC2').length).toBeGreaterThan(0)
  })

  it('切换连接器时清除之前的选择，并只显示当前接口的功能', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '引脚 A4，VBUS' }))
    await user.click(screen.getByRole('tab', { name: /USB-A 2\.0/ }))

    expect(screen.getByRole('heading', { name: '等待选择一个引脚' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /USB PD 协商/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /USB 2\.0 数据/ })).toBeInTheDocument()
  })
})
