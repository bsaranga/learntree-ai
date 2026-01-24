import { Graph } from '@/components/app/graph/graph';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    component: Graph,
    title: 'App/Graph',
    decorators: [
        (Story) => (
            <div className='h-[95vh] border border-slate-200 dark:border-slate-800'>
                <Story/>
            </div>
        )
    ]
} satisfies Meta<typeof Graph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        id: 'mock-graph-id',
        title: 'Sample Graph',
        domains: ['Technology', 'Science'],
    },
}

export const Minimap: Story = {
    args: {
        id: 'mock-graph-id',
        title: 'Sample Graph',
        domains: ['Technology', 'Science'],
        isMinimap: true,
    },
}

export const ChatCollapsed: Story = {
    args: {
        id: 'mock-graph-id',
        title: 'Sample Graph',
        domains: ['Technology', 'Science'],
        isChatCollapsed: true,
        onExpandChat: () => console.log('Expand chat clicked'),
    },
}
