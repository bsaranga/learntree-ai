import { Chat } from '@/components/app/chat';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    component: Chat,
    title: 'App/Chat',
    decorators: [
        (Story) => (
            <div className='h-[95vh] border border-slate-200 dark:border-slate-800'>
                <Story/>
            </div>
        )
    ]
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {},
}