import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'

import { Chat } from '@/components/app/chat'

const meta = {
  title: 'Components/Chat',
  component: Chat,
  parameters: {
    layout: 'centered'
  },
  tags: ['autodocs'],
  args: {
    onCollapse: fn(),
  },
} satisfies Meta<typeof Chat>

export default meta
type Story = StoryObj<typeof meta>

// Default chat view
export const Default: Story = {
  args: {},
}