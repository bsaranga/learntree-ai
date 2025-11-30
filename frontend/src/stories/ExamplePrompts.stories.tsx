import { ExamplePrompts } from '@/components/app/example-prompts'
import type { Meta, StoryObj } from '@storybook/react'
import { /* expect, */ fn, /* userEvent, within */ } from 'storybook/test'

const meta = {
  component: ExamplePrompts,
  title: 'App/ExamplePrompts',
  args: {
    onPromptSelect: fn(),
    disabled: false,
  },
  decorators: [
    (Story) => (
      <div className="p-8">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ExamplePrompts>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {},
}
