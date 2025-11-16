import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'

import { Graph } from '@/components/app/graph'

const meta = {
  title: 'Components/Graph',
  component: Graph,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    domains: { control: 'object' },
    isChatCollapsed: { control: 'boolean' },
  },
  args: {
    onExpandChat: fn(),
  },
} satisfies Meta<typeof Graph>

export default meta
type Story = StoryObj<typeof meta>

// Default graph view with chat expanded
export const Default: Story = {
  args: {
    title: 'Understanding React Hooks',
    domains: ['React', 'JavaScript', 'Frontend'],
    isChatCollapsed: false,
  }
}
