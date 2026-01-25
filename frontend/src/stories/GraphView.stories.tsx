import { GraphView } from '@/components/app/graph-view';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
    component: GraphView,
    title: 'App/GraphView',
    args: {
        id: 'mock-graph-id',
        title: 'Sample Graph View',
        domains: ['Technology', 'Science'],
        initialUserPrompt: 'Explain the fundamentals of machine learning',
    },
    decorators: [
        (Story) => (
            <div className='h-[95vh]'>
                <Story/>
            </div>
        )
    ]
} satisfies Meta<typeof GraphView>

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {},
}
